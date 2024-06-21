import type { SerializedType, SerializedTypeKind } from './SerializedTypes';
import type { Value } from '.';
import { DeciNumber, type DeciNumberBase } from '@decipad/number';

export type GenericResultGenerator<T> = (
  start?: number,
  end?: number
) => AsyncGenerator<T>;

export interface ResultGenerator {
  (start?: number, end?: number): AsyncGenerator<OneResult>;
  WASM_ID?: string;
  WASM_REALM_ID?: 'compute-backend';
}

export type ResultNumber = DeciNumberBase;
export type ResultString = string;
export type ResultBoolean = boolean;
export type ResultDate = bigint | undefined;
export type ResultRange = [ResultNumber, ResultNumber] | [bigint, bigint];
export type ResultColumn = ResultGenerator;
export type ResultMaterializedColumn = OneResult[];
export type ResultRow = OneResult[];
export type ResultTable = Array<ResultColumn>;
export type ResultTree = Value.Tree;
export type ResultMaterializedTable = ResultMaterializedColumn[];
export type ResultUnknown = symbol;
export type ResultFunction = Value.FunctionValue;

// trees
export type ResultTreeGroup = {
  root: OneResult;
  children: ResultTreeGroup[];
};

export type OneMaterializedResult =
  | ResultNumber
  | ResultString
  | ResultBoolean
  | ResultDate
  | ResultRange
  | ResultMaterializedColumn
  | ResultRow
  | ResultMaterializedTable
  | ResultUnknown
  | ResultFunction;

export type OneResult =
  | ResultNumber
  | ResultString
  | ResultBoolean
  | ResultDate
  | ResultRange
  | ResultColumn
  | ResultMaterializedColumn
  | ResultRow
  | ResultTable
  | ResultTree
  | ResultMaterializedTable
  | ResultUnknown
  | ResultFunction;

// Can be used as Result to represent the entire spectrum of possible result values and types or
// Result<'number'> to represent a specific kind of result value and type.
export type Result<T extends SerializedTypeKind = SerializedTypeKind> = {
  value: T extends 'number'
    ? ResultNumber
    : T extends 'boolean'
    ? ResultBoolean
    : T extends 'string'
    ? ResultString
    : T extends 'date'
    ? ResultDate
    : T extends 'range'
    ? ResultRange
    : T extends 'column'
    ? ResultColumn
    : T extends 'materialized-column'
    ? ResultMaterializedColumn
    : T extends 'table'
    ? ResultTable
    : T extends 'materialized-table'
    ? ResultMaterializedTable
    : T extends 'row'
    ? ResultRow
    : T extends 'tree'
    ? ResultTree
    : T extends 'function'
    ? ResultFunction
    : T extends 'type-error'
    ? ResultUnknown | null
    : T extends 'pending'
    ? ResultUnknown
    : never;
  type: T extends SerializedTypeKind ? Extract<SerializedType, { kind: T }> : T;
};

export type AnyResult = Result<SerializedTypeKind>;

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
  if (result instanceof String) {
    return 'string';
  }
  if (
    typeof result === 'function' &&
    'WASM_ID' in result &&
    typeof result.WASM_ID === 'string' &&
    'WASM_REALM_ID' in result &&
    result.WASM_REALM_ID === 'compute-backend'
  ) {
    return 'column';
  }
  // could be other types, but we can't really check inside as array might have zero length :( yolo I guess
  if (Array.isArray(result)) {
    return 'table';
  }
  throw new Error('Unsupported type');
};

type AtomicTypeDescription = {
  type: 'string' | 'boolean' | 'fraction';
};

type ColumnTypeDescription = {
  type: 'column';
  length: bigint;
  content_type: TypeDescription;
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
      const { s, n, d, infinite } = res;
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
        length: 0n,
      };

      let dataLength = 0;
      const dataArr = [];
      for await (const val of resGenerator) {
        const serializedVal = await serializeResultForRust({
          value: val,
          type: {
            kind: type_description.content_type?.type || getOneResultType(val),
          } as SerializedType,
        });
        if (!type_description.content_type) {
          type_description.content_type = serializedVal.type_description;
        }
        (type_description.length as bigint) += 1n;
        dataLength += serializedVal.data.length;

        dataArr.push(serializedVal.data);
      }

      const buffer = new Uint8Array(dataLength);
      for (let i = 0, offset = 0; i < dataArr.length; i++) {
        buffer.set(dataArr[i], offset);
        offset += dataArr[i].length;
      }

      return {
        type_description: type_description as ColumnTypeDescription,
        data: new Uint8Array(),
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
