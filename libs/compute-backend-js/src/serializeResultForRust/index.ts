import DeciNumber from '@decipad/number';
import {
  AnyResult,
  ResultNumber,
  ResultString,
  ResultBoolean,
  Result,
} from 'libs/language-interfaces/src/Result';

// Warning: if you want to add values to this, you must update their corresponding values in Rust too!
enum ResultType {
  Boolean,
  Fraction,
  Float,
  String,
  Column,
}

const fixedLengths = {
  [ResultType.Fraction]: 16,
  [ResultType.Float]: 8,
  [ResultType.Boolean]: 1,
};

export type SerializedResult = {
  type: BigUint64Array;
  data: Uint8Array;
};

export const serializeResultForRust = async (
  result: AnyResult,
  offset: number
): Promise<SerializedResult> => {
  result.type.kind;
  switch (result.type.kind) {
    case 'number': {
      const value = result.value as ResultNumber;
      const { s, n = 1n, d = 1n, infinite = false } = value;
      const ns = s === undefined ? 1 : s < 0 ? -1 : 1;

      const data = BigInt64Array.from([
        BigInt(ns) * (n || 0n),
        infinite ? 0n : d || 0n,
      ]);

      const type = BigUint64Array.from([
        BigInt(ResultType.Fraction), // type
        BigInt(offset), // offset
        BigInt(fixedLengths[ResultType.Fraction]), // length
      ]);

      const serializedResult: SerializedResult = {
        type,
        data: new Uint8Array(data.buffer),
      };
      return serializedResult;
    }
    case 'boolean': {
      const value = result.value as ResultBoolean;
      const data = new Uint8Array([value ? 1 : 0]);

      const type = BigUint64Array.from([
        BigInt(ResultType.Boolean), // type
        BigInt(offset), // offset
        BigInt(fixedLengths[ResultType.Boolean]), // length
      ]);

      const serializedResult: SerializedResult = {
        type,
        data,
      };
      return serializedResult;
    }
    case 'string': {
      const value = result.value as ResultString;
      const data = new TextEncoder().encode(value);

      const type = BigUint64Array.from([
        BigInt(ResultType.String), // type
        BigInt(offset), // offset
        BigInt(data.length), // length
      ]);

      const serializedResult: SerializedResult = {
        type,
        data,
      };
      return serializedResult;
    }
    case 'column': {
      const columnResult = result as Result<'column'>;

      const dataArray: Uint8Array[] = [];
      let dataLength = 0;
      let uniformDataLength = true;
      const typeArray: BigUint64Array[] = [];
      let contentType: BigUint64Array | undefined = undefined;
      for await (const val of columnResult.value()) {
        const serialized = await serializeResultForRust(
          {
            value: val,
            type: columnResult.type.cellType,
          },
          dataLength
        );
        if (dataArray[0] && serialized.data.length !== dataArray[0].length) {
          uniformDataLength = false;
        }
        if (!contentType) {
          contentType = serialized.type;
        }
        dataLength += serialized.data.length;
        typeArray.push(serialized.type);
        dataArray.push(serialized.data);
      }

      const data = new Uint8Array(dataLength);
      // loop over data array and push to data
      let dataOffset = 0;
      for (const d of dataArray) {
        data.set(d, dataOffset);
        dataOffset += d.length;
      }

      if (uniformDataLength && contentType !== undefined) {
        // convert content type to compressed content type
        contentType[0] = contentType[0] | (1n << 63n); // columns
        contentType[1] = BigInt(dataArray.length); // length
        contentType[2] = BigInt(dataArray[0].length); // content length
        // Create the type byte array
        const type = BigUint64Array.from([
          // column type
          BigInt(ResultType.Column), // type
          BigInt(offset), // offset
          BigInt(data.length), // length
          // contents type
          ...contentType,
        ]);
        return {
          type,
          data,
        };
      } else {
        const type = new BigUint64Array(3 + typeArray.length * 3);
        type[0] = BigInt(ResultType.Column); // type
        type[1] = BigInt(offset); // offset
        type[2] = BigInt(data.length); // length
        typeArray.forEach((t, i) => {
          type[i * 3 + 3] = t[0];
          type[i * 3 + 4] = t[1];
          type[i * 3 + 5] = t[2];
        });
        return {
          type,
          data,
        };
      }
    }
    default: {
      throw new Error(`Unsupported type ${result.type.kind}`);
    }
  }
};

function decodeNumber(number: bigint): [boolean, ResultType] {
  const firstBit = (number & BigInt(1 << 63)) !== BigInt(0);
  const originalNumber = Number(number & BigInt(0x7fffffffffffffff));

  let result: ResultType;
  switch (originalNumber) {
    case 0:
      result = ResultType.Boolean;
      break;
    case 1:
      result = ResultType.Fraction;
      break;
    case 2:
      result = ResultType.Float;
      break;
    case 3:
      result = ResultType.String;
      break;
    case 4:
      result = ResultType.Column;
      break;
    default:
      throw new Error(`Invalid ResultType value: ${originalNumber}`);
  }

  return [firstBit, result];
}

function readBigIntFromUint8Array(array: Uint8Array, offset: number): bigint {
  const buffer = array.slice(offset, offset + 8);
  return BigInt(new DataView(buffer.buffer).getBigInt64(0, true));
}

function readNumberFromUint8Array(array: Uint8Array, offset: number): number {
  const buffer = array.slice(offset, offset + 8);
  return new DataView(buffer.buffer).getFloat64(0, true);
}

const decodeData = (data: Uint8Array, typeDescription: bigint[]): Result => {
  const [isCompressed, resultType] = decodeNumber(typeDescription[0]);
  if (isCompressed) {
    throw new Error('Compressed data is not supported at the top level');
  }

  const offset = Number(typeDescription[1]);
  const length = Number(typeDescription[2]);

  switch (resultType) {
    case ResultType.Boolean:
      return { type: { kind: 'boolean' }, value: data[offset] !== 0 };

    case ResultType.Fraction: {
      const numerator = readBigIntFromUint8Array(data, offset);
      const denominator = readBigIntFromUint8Array(data, offset + 8);
      return {
        type: { kind: 'number' },
        value: new DeciNumber({ n: numerator, d: denominator }),
      };
    }

    case ResultType.String: {
      const buffer = data.slice(offset, offset + length);
      const value = new TextDecoder().decode(buffer);
      return { type: { kind: 'string' }, value };
    }

    case ResultType.Float: {
      throw new Error('Floats are not supported yet');
    }

    case ResultType.Column: {
      const [isCompressed] = decodeNumber(typeDescription[3]);
      const columnContents: Result[] = [];

      if (!isCompressed) {
        let typeDescriptionOffset = 3;
        const max = offset + length;
        while (typeDescriptionOffset < max) {
          const typeDescriptionSlice = typeDescription.slice(
            typeDescriptionOffset
          );
          const result = decodeData(data, typeDescriptionSlice);
          columnContents.push(result);
          typeDescriptionOffset += 3;
        }
      } else {
        const itemCount = Number(typeDescription[4]);
        const itemLength = Number(typeDescription[5]);
        for (let i = 0; i < itemCount; i++) {
          const newOffset = offset + i * itemLength;
          const typeDescriptionSlice = [...typeDescription.slice(3)];
          typeDescriptionSlice[0] =
            typeDescriptionSlice[0] & BigInt(0x7fffffffffffffff);
          typeDescriptionSlice[1] = BigInt(newOffset);
          typeDescriptionSlice[2] = BigInt(itemLength);

          columnContents.push(decodeData(data, typeDescriptionSlice));
        }
      }
      return {
        type: {
          kind: 'column',
          cellType: { kind: 'anything' },
          indexedBy: 'number',
        }, // TODO fix this
        value: columnContents,
      };
    }

    default:
      throw new Error('Unsupported result type');
  }
};

export const deserializeResultFromRust = (val: {
  type: BigUint64Array;
  data: Uint8Array;
}): Result => {
  const typeDescription = Array.from(val.type);
  return decodeData(val.data, typeDescription);
};
