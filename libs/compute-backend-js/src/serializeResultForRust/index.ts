import DeciNumber from '@decipad/number';
import {
  AnyResult,
  ResultNumber,
  ResultString,
  ResultBoolean,
  Result,
  ResultGenerator,
  OneResult,
} from 'libs/language-interfaces/src/Result';
import { chunk } from 'lodash';
const chunk3 = <T>(x: Array<T>) => chunk(x, 3);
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
  dataOffset: number = 0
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
        BigInt(dataOffset), // offset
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
        BigInt(dataOffset), // offset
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
        BigInt(dataOffset), // offset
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
      const typeArray: BigUint64Array[] = [];
      let dataLength = 0;
      let uniformDataLength = true;
      let contentTypeInt: BigUint64Array | undefined = undefined;
      for await (const value of columnResult.value()) {
        const serialized = await serializeResultForRust(
          {
            value,
            type: columnResult.type.cellType,
          },
          dataLength
        );
        if (dataArray[0] && serialized.data.length !== dataArray[0].length) {
          uniformDataLength = false;
        }
        if (!contentTypeInt) {
          contentTypeInt = serialized.type;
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

      if (uniformDataLength && contentTypeInt !== undefined) {
        // convert content type to compressed content type
        contentTypeInt[0] = contentTypeInt[0] | (1n << 63n); // columns
        contentTypeInt[1] = BigInt(dataArray.length); // length
        contentTypeInt[2] = BigInt(dataArray[0].length); // content length
        // Create the type byte array
        const type = BigUint64Array.from([
          // column type
          BigInt(ResultType.Column), // type
          BigInt(1n), // offset... this is wrong for now
          BigInt(data.length), // length
          // contents type
          ...contentTypeInt,
        ]);
        return {
          type,
          data,
        };
      } else {
        const contentIsCollectionType =
          columnResult.type.cellType.kind === 'column';
        if (contentIsCollectionType) {
          const atomicTypesIndex = typeArray[0].findIndex((x, i) => {
            if (i % 3) return false; // ignore all but every third element
            return x !== 4n;
          });
          let typeArrayLength = 3;
          typeArray.forEach((ta) => (typeArrayLength += ta.length));
          const type = new BigUint64Array(typeArrayLength);
          type[0] = 4n;
          type[1] = 1n;
          type[2] = BigInt(typeArray.length);

          let atomicTypesOffset = atomicTypesIndex * typeArray.length + 3;
          let cumulativeDataLength = 0n;

          // Uses the old type position of a type as a key, saves the new type position of the type as a
          const positionsDict = new Map<string, number>();
          typeArray.forEach((ts, i) => {
            const atomicTypes = ts.subarray(atomicTypesIndex);

            console.log('ts', chunk3(Array.from(ts)));
            for (let j = 0; j < atomicTypes.length; j += 3) {
              type[atomicTypesOffset] = atomicTypes[j];
              type[atomicTypesOffset + 1] = cumulativeDataLength;
              type[atomicTypesOffset + 2] = atomicTypes[j + 2];
              // The first number i refers to the ith array
              // The second number is the the index that would be used by other types to refer to this type.
              // i.e. it's its index in the original array divided by 3
              const positionInOriginalArray = (atomicTypesIndex + j) / 3;
              positionsDict.set(
                `${i}:${positionInOriginalArray}`,
                atomicTypesOffset / 3
              );
              atomicTypesOffset += 3;
              cumulativeDataLength += atomicTypes[j + 2];
            }
          });

          console.log('positionsDict', positionsDict);
          let collectionTypesOffset = atomicTypesIndex * typeArray.length;
          for (let i = typeArray.length - 1; i >= 0; i--) {
            const ts = typeArray[i];
            const collectionTypes = ts.subarray(0, atomicTypesIndex);
            // loop backwards over collection types
            for (let j = collectionTypes.length - 3; j >= 0; j -= 3) {
              type[collectionTypesOffset] = collectionTypes[j];
              const oldPosition = collectionTypes[j + 1];
              const newPosition = positionsDict.get(`${i}:${oldPosition}`);
              type[collectionTypesOffset + 1] = BigInt(newPosition as number);
              type[collectionTypesOffset + 2] = collectionTypes[j + 2];
              const positionInOriginalArray = j / 3;
              // Save the new position of the type for use by types that refer to this
              positionsDict.set(
                `${i}:${positionInOriginalArray}`,
                collectionTypesOffset / 3
              );
              collectionTypesOffset -= 3;
            }
          }

          return { type, data };
        } else {
          const type = new BigUint64Array(3 + typeArray.length * 3);
          type[0] = BigInt(ResultType.Column);
          type[1] = 1n;
          type[2] = BigInt(typeArray.length);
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
    }

    default: {
      throw new Error(`Unsupported type ${result.type.kind}`);
    }
  }
};

const isAtomic = (resultType: ResultType) => {
  return resultType === ResultType.Column ? false : true;
};

function decodeNumber(number: bigint): [boolean, ResultType] {
  const firstBit = (number & BigInt(1 << 63)) !== BigInt(0);
  const originalNumber = Number(
    number & ((BigInt(1) << BigInt(63)) - BigInt(1))
  );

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

const decodeData = (
  data: Uint8Array,
  typeDescription: bigint[],
  typeDescriptionPointer = 0
): Result => {
  const [isCompressed, resultType] = decodeNumber(
    typeDescription[3 * typeDescriptionPointer]
  );

  if (isCompressed) {
    throw new Error('Compressed data is not supported at the top level');
  }

  const offset = Number(typeDescription[3 * typeDescriptionPointer + 1]);
  const length = Number(typeDescription[3 * typeDescriptionPointer + 2]);

  switch (resultType) {
    case ResultType.Boolean: {
      return { type: { kind: 'boolean' }, value: data[offset] !== 0 };
    }

    case ResultType.Fraction: {
      const numerator = readBigIntFromUint8Array(data, offset);
      const denominator = readBigIntFromUint8Array(data, offset + 8);
      let deciNumber: DeciNumber;
      if (denominator === 0n && numerator > 0n) {
        deciNumber = new DeciNumber({ infinite: true });
      } else if (denominator === 0n && numerator < 0n) {
        deciNumber = new DeciNumber({ infinite: true, s: -1 });
      } else {
        deciNumber = new DeciNumber({ n: numerator, d: denominator, s: 1n });
      }
      return {
        type: { kind: 'number' },
        value: deciNumber,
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
      const dataTypeOffset = offset;
      const dataTypeLength = length;

      let generator: ResultGenerator;
      if (!isCompressed) {
        generator = async function* () {
          for (
            let i = dataTypeOffset;
            i < dataTypeOffset + dataTypeLength;
            i++
          ) {
            yield decodeData(data, typeDescription, i).value as OneResult;
          }
        };
      } else {
        generator = async function* () {
          const itemCount = Number(typeDescription[4]);
          const itemLength = Number(typeDescription[5]);
          for (let i = 0; i < itemCount; i++) {
            const newOffset = offset + i * itemLength;
            const typeDescriptionSlice = [...typeDescription.slice(3)];
            typeDescriptionSlice[0] =
              typeDescriptionSlice[0] & ((BigInt(1) << BigInt(63)) - BigInt(1));
            typeDescriptionSlice[1] = BigInt(newOffset);
            typeDescriptionSlice[2] = BigInt(itemLength);

            // TODO get rid of "as"
            yield decodeData(data, typeDescriptionSlice).value as OneResult;
          }
        };
      }
      return {
        type: {
          kind: 'column',
          cellType: { kind: 'anything' }, // TODO fix this
          indexedBy: 'number',
        },
        value: generator,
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
  const typeDescription = Array.from(val.type); // TODO consider passing BigUint64Array directly
  const result = decodeData(val.data, typeDescription);
  return result;
};
