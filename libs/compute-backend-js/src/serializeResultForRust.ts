import {
  SerializedType,
  SerializedTypeKind,
} from '@decipad/language-interfaces';
import DeciNumber from '@decipad/number';
import {
  AnyResult,
  OneResult,
  ResultColumn,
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

const resultEnumFromName = (name: string): ResultType => {
  switch (name) {
    case 'number':
      return ResultType.Fraction;
    case 'boolean':
      return ResultType.Boolean;
    case 'string':
      return ResultType.String;
    case 'column':
      return ResultType.Column;
    default:
      throw new Error('Unsupported type');
  }
};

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
      const cellType = columnResult.type.cellType.kind;

      const cellTypeLength: number | undefined = fixedLengths[
        resultEnumFromName(cellType) as 0 | 1 | 2 // it may not actually be one of these
      ] as ResultType;
      if (cellTypeLength === undefined) {
        let dataLength = 0;
        const dataArray = [];
        const typeArray: BigUint64Array[] = [];
        for await (const val of columnResult.value()) {
          const serialized = await serializeResultForRust(
            {
              value: val,
              type: columnResult.type.cellType,
            },
            dataLength
          );
          dataLength += serialized.data.length;

          dataArray.push(serialized.data);
          typeArray.push(serialized.type);
        }

        // Create the type byte array
        const type = new BigUint64Array(3 + typeArray.length * 3);
        type[0] = BigInt(ResultType.Column); // type
        type[1] = BigInt(offset); // offset
        type[2] = BigInt(dataLength); // length
        typeArray.forEach((t, i) => {
          type[i * 3 + 3] = t[0];
          type[i * 3 + 4] = t[1];
          type[i * 3 + 5] = t[2];
        });

        // Create the data byte array
        const data = new Uint8Array(dataLength);
        // loop over data array and push to data
        let dataOffset = 0;
        for (const d of dataArray) {
          data.set(d, dataOffset);
          dataOffset += d.length;
        }

        return {
          type,
          data,
        };
      } else {
        const dataArray: Uint8Array[] = [];
        let uniformDataLength = true;
        let contentType: BigUint64Array | undefined = undefined;
        for await (const val of columnResult.value()) {
          const serialized = await serializeResultForRust(
            {
              value: val,
              type: columnResult.type.cellType,
            },
            dataArray.length * cellTypeLength
          );
          if (dataArray[0] && serialized.data.length !== dataArray[0].length) {
            uniformDataLength = false;
          }
          if (!contentType) {
            contentType = serialized.type;
          }
          dataArray.push(serialized.data);
        }

        // TODO this is unnecessary as it stands; but we could use it to get rid of if cellTypeLength === undefined
        if (uniformDataLength && contentType !== undefined) {
          const data = new Uint8Array(dataArray.length * cellTypeLength);
          // loop over data array and push to data
          let dataOffset = 0;
          for (const d of dataArray) {
            data.set(d, dataOffset);
            dataOffset += d.length;
          }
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
          throw new Error('Expected uniform data');
        }
      }
    }
    default: {
      throw new Error(`Unsupported type ${result.type.kind}`);
    }
  }
};
