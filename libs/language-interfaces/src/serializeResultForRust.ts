/* eslint-disable camelcase */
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
} from 'libs/language-interfaces/src/Result';

type AtomicTypeDescription = {
  type: 'string' | 'boolean' | 'fraction';
};

type ColumnTypeDescription = {
  type: 'column';
  length: number;
  content_type: TypeDescription;
  content_lengths?: number[];
};

type TableTypeDescription = {
  type: 'table';
  content_type: ColumnTypeDescription;
};

type TypeDescription =
  | AtomicTypeDescription
  | ColumnTypeDescription
  | TableTypeDescription;

type SerializedResult = {
  type_description: TypeDescription;
  data: Uint8Array;
};

const getOneResultType = (result: OneResult): SerializedTypeKind => {
  // boolean
  if (typeof result === 'boolean') {
    return 'boolean';
  }
  if (typeof result === 'bigint') {
    return 'date';
  }
  // DeciNumberBase is an interface, can we always assume values are an instance of DeciNumber?
  if (result instanceof DeciNumber) {
    return 'number';
  }
  if (typeof result === 'string') {
    return 'string';
  }
  if (typeof result === 'function') {
    return 'column';
  }
  // could be other types, but we can't really check inside as array might have zero length :( yolo I guess
  if (Array.isArray(result)) {
    return 'table';
  }
  throw new Error('Unsupported type');
};

export const serializeResultForRust = async (
  result: AnyResult & { type: Pick<SerializedType, 'kind'> }
): Promise<SerializedResult> => {
  switch (result.type.kind) {
    case 'boolean': {
      const data = Uint8Array.from([result.value ? 1 : 0]);
      return {
        type_description: { type: 'boolean' },
        data,
      };
    }
    case 'number': {
      const res = result.value as ResultNumber;
      const { s, n = 1n, d = 1n, infinite = false } = res;
      const ns = s === undefined ? 1 : s < 0 ? -1 : 1;

      const data = BigInt64Array.from([
        BigInt(ns) * (n || 0n),
        infinite ? 0n : d || 0n,
      ]);

      return {
        type_description: { type: 'fraction' },
        data: new Uint8Array(data.buffer),
      } as SerializedResult;
    }
    case 'string': {
      // could be a problem
      const data = new TextEncoder().encode(result.value as ResultString);
      return {
        type_description: { type: 'string' },
        data,
      };
    }
    case 'column': {
      const res = result.value as ResultColumn;
      const resGenerator = res();
      const type_description: Partial<ColumnTypeDescription> = {
        type: 'column',
        length: 0,
      };

      let dataLength = 0;
      const contentLengths: number[] = [];
      const dataArr = [];
      for await (const val of resGenerator) {
        const serializedVal = await serializeResultForRust({
          value: val,
          type: {
            kind: getOneResultType(val),
          } as SerializedType,
        });
        if (!type_description.content_type) {
          type_description.content_type = serializedVal.type_description;
        }
        (type_description.length as number) += 1;
        dataLength += serializedVal.data.length;
        contentLengths.push(serializedVal.data.length);

        dataArr.push(serializedVal.data);
      }

      if (type_description.content_type?.type === 'string') {
        type_description.content_lengths = contentLengths;
      }

      const data = new Uint8Array(dataLength);
      for (let i = 0, offset = 0; i < dataArr.length; i++) {
        data.set(dataArr[i], offset);
        offset += dataArr[i].length;
      }

      return {
        type_description: type_description as ColumnTypeDescription,
        data,
      };
    }
    case 'table': {
      // TODO implement!
      throw new Error('Unsupported type');
    }
    default: {
      throw new Error('Unsupported type');
    }
  }
};
