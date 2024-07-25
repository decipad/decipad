import DeciNumber from '@decipad/number';
import {
  AnyResult,
  ResultNumber,
  ResultString,
  ResultBoolean,
  Result,
  ResultGenerator,
  OneResult,
  ResultDate,
} from 'libs/language-interfaces/src/Result';
import { Specificity } from 'libs/language-interfaces/src/Time';
// Warning: if you want to add values to this, you must update their corresponding values in Rust too!
enum ResultType {
  Boolean = 0,
  Fraction = 1,
  Float = 2,
  String = 3,
  Column = 4, // All columns are materialized in Rust, so this is a materialized column too
  Date = 5,
  Table = 6,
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

export const serializeResultIter = async <T extends AnyResult>(
  results: T[],
  typeArray: number[],
  dataArray: Uint8Array[],
  dataLength = { n: 0 } // allow this value to be mutated globally
) => {
  const nextResults: AnyResult[] = [];
  const initialTypeArrayLength = typeArray.length;

  // leaving this unused for now; but will be needed to compress data at some point
  for (const result of results) {
    switch (result.type.kind) {
      case 'boolean': {
        const value = result.value as ResultBoolean;
        const data = new Uint8Array([value ? 1 : 0]);
        dataArray.push(data);

        typeArray.push(ResultType.Boolean);
        typeArray.push(dataLength.n);
        typeArray.push(fixedLengths[ResultType.Boolean]);
        dataLength.n += fixedLengths[ResultType.Boolean];
        break;
      }
      case 'number': {
        const value = result.value as ResultNumber;
        const { s, n = 1n, d = 1n, infinite = false } = value;
        const ns = s === undefined ? 1 : s < 0 ? -1 : 1;

        const data = new BigInt64Array([
          BigInt(ns) * (n || 0n),
          infinite ? 0n : d || 0n,
        ]);

        dataArray.push(new Uint8Array(data.buffer));

        typeArray.push(ResultType.Fraction);
        typeArray.push(dataLength.n);
        typeArray.push(fixedLengths[ResultType.Fraction]);
        dataLength.n += fixedLengths[ResultType.Fraction];
        break;
      }
      case 'date': {
        const value = result.value as ResultDate;
        const specificity = result.type.date;
        dataArray.push(new Uint8Array([timeSpecificityToNumber(specificity)]));
        let contentLength = 1; // 1 is length of specificity
        if (value !== undefined) {
          const data = new Uint8Array(new BigUint64Array([value]).buffer);
          dataArray.push(data);
          contentLength += 8;
        }

        typeArray.push(ResultType.Date);
        typeArray.push(dataLength.n);
        typeArray.push(contentLength);
        dataLength.n += contentLength;
        break;
      }
      case 'string': {
        const value = result.value as ResultString;
        const data = new TextEncoder().encode(value);
        dataArray.push(data);

        typeArray.push(ResultType.String);
        typeArray.push(dataLength.n);
        typeArray.push(data.length);
        dataLength.n += data.length;
        break;
      }
      case 'column': {
        const columnResult = result as Result<'column'>;
        typeArray.push(ResultType.Column);
        typeArray.push(-1); // Placeholder value; fixed after loop.

        let childCount = 0;
        // TODO use: all(columnResult.value());
        for await (const value of columnResult.value()) {
          childCount += 1;
          nextResults.push({
            value,
            type: columnResult.type.cellType,
          });
        }
        typeArray.push(childCount);
        break;
      }
      case 'table': {
        const tableResult = result as Result<'table'>;
        typeArray.push(ResultType.Table);
        typeArray.push(-1); // Placeholder value; fixed after loop.
        const {
          kind: _kinda,
          symbol: _symbol,
          node: _node,
          ...meta
        } = result.type;

        let childCount = 1;
        nextResults.push({
          value: JSON.stringify(meta),
          type: { kind: 'string' },
        });
        for await (const value of tableResult.value) {
          const cellType = result.type.columnTypes[childCount - 1];

          if (cellType === undefined) {
            throw new Error('Column type not found');
          }
          nextResults.push({
            value,
            type: {
              kind: 'column',
              cellType,
              indexedBy: 'number',
            },
          });
          childCount += 1;
        }
        typeArray.push(childCount);
        break;
      }
      case 'materialized-column': {
        const columnResult = result as Result<'materialized-column'>;
        typeArray.push(ResultType.Column);
        typeArray.push(-1); // Placeholder value; fixed after loop.

        // TODO use: all(columnResult.value());
        for (let i = 0; i < columnResult.value.length; i++) {
          const value = columnResult.value[i];
          nextResults.push({
            value,
            type: columnResult.type.cellType,
          });
        }
        typeArray.push(columnResult.value.length);
        break;
      }
      case 'materialized-table': {
        const tableResult = result as Result<'materialized-table'>;
        typeArray.push(ResultType.Table);
        typeArray.push(-1); // Placeholder value; fixed after loop.
        const {
          kind: _kinda,
          symbol: _symbol,
          node: _node,
          ...meta
        } = result.type;

        let childCount = 1;
        nextResults.push({
          value: JSON.stringify(meta),
          type: { kind: 'string' },
        });
        for (const value of tableResult.value) {
          const cellType = result.type.columnTypes[childCount - 1];

          if (cellType === undefined) {
            throw new Error('Column type not found');
          }
          nextResults.push({
            value,
            type: {
              kind: 'materialized-column',
              cellType,
              indexedBy: 'number',
            },
          });
          childCount += 1;
        }
        typeArray.push(childCount);
        break;
      }
    }
  }

  // Time to fix those placeholder values
  let offset = typeArray.length / 3;
  for (let i = initialTypeArrayLength; i < typeArray.length; i += 3) {
    if (typeArray[i] !== 4 && typeArray[i] !== 6) continue;
    typeArray[i + 1] = offset;
    offset += typeArray[i + 2];
  }

  if (nextResults.length > 0) {
    await serializeResultIter(nextResults, typeArray, dataArray, dataLength);
  }
};

export const serializeResult = async (
  result: AnyResult
): Promise<SerializedResult> => {
  const typeArray: number[] = [];
  const dataArray: Uint8Array[] = [];
  const dataLength = { n: 0 };

  await serializeResultIter([result], typeArray, dataArray, dataLength);

  const totalTypeLength = typeArray.length;
  const type = new BigUint64Array(totalTypeLength);

  for (let i = 0; i < totalTypeLength; i++) {
    type[i] = BigInt(typeArray[i]);
  }

  const totalDataLength = dataLength.n;
  const data = new Uint8Array(totalDataLength);
  let offset = 0;

  for (const arr of dataArray) {
    data.set(arr, offset);
    offset += arr.length;
  }

  return { type, data };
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
    case 5:
      result = ResultType.Date;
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

const timeSpecificityToNumber = (specificity: Specificity): number => {
  switch (specificity) {
    case 'undefined':
      return 0;
    case 'year':
      return 1;
    case 'quarter':
      return 2;
    case 'month':
      return 3;
    case 'day':
      return 4;
    case 'hour':
      return 5;
    case 'minute':
      return 6;
    case 'second':
      return 7;
    case 'millisecond':
      return 8;
  }
};

const numberToTimeSpecificity = (number: number): Specificity => {
  switch (number) {
    case 0:
      return 'undefined';
    case 1:
      return 'year';
    case 2:
      return 'quarter';
    case 3:
      return 'month';
    case 4:
      return 'day';
    case 5:
      return 'hour';
    case 6:
      return 'minute';
    case 7:
      return 'second';
    case 8:
      return 'millisecond';
    default:
      throw new Error(`Invalid time specificity number: ${number}`);
  }
};

const deserializeResultIter = (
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

    case ResultType.Date: {
      const specificity = numberToTimeSpecificity(Number(data[offset]));
      const value =
        length === 1 ? undefined : readBigIntFromUint8Array(data, offset + 1);
      return { type: { kind: 'date', date: specificity }, value };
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
            yield deserializeResultIter(data, typeDescription, i)
              .value as OneResult;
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
            yield deserializeResultIter(data, typeDescriptionSlice)
              .value as OneResult;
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
    case ResultType.Table: {
    }
  }
};

export const deserializeResult = (val: {
  type: BigUint64Array;
  data: Uint8Array;
}): Result => {
  const typeDescription = Array.from(val.type); // TODO consider passing BigUint64Array directly
  const result = deserializeResultIter(val.data, typeDescription);
  return result;
};
