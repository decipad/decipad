import { immerable, produce } from 'immer';
import type { AST, Time } from '..';
import * as t from './buildType';
import {
  divideUnit,
  getRangeOf,
  isColumn,
  isDate,
  isPrimitive,
  isRange,
  isScalar,
  isTable,
  isTableOrRow,
  isTimeQuantity,
  multiplyUnit,
  reduced,
  reducedToLowest,
  sameAs,
  sharePercentage,
  withAtParentIndex,
  withMinimumColumnCount,
} from './checks';
import { InferError } from './InferError';
import type { Unit } from './unit-type';

export type PrimitiveTypeName = 'number' | 'string' | 'boolean';

type CombineArg =
  | Type
  | Promise<Type>
  | ((t: Type | Promise<Type>) => Promise<Type> | Type);

export class Type {
  [immerable] = true;

  node: AST.Node | null = null;
  errorCause: InferError | null = null;

  type: PrimitiveTypeName | null = null;
  unit: Unit[] | null = null;
  numberFormat: AST.NumberFormat | null = null;
  numberError: 'month-day-conversion' | null = null;

  date: Time.Specificity | null = null;

  rangeOf: Type | null = null;

  // Indices (columns, tables, imported tables)
  indexName: string | null = null;
  indexedBy: string | null = null;

  // Column
  cellType: Type | null = null;
  atParentIndex: number | null = null;

  // Table
  columnTypes: Type[] | null = null;
  columnNames: string[] | null = null;

  rowIndexName: string | null = null;
  rowCellTypes: Type[] | null = null;
  rowCellNames: string[] | null = null;

  // Functions are impossible types with functionness = true
  functionness = false;
  functionName: string | undefined;
  functionArgCount: number | undefined;

  // Set to true when the type is still pending inference
  pending = false;

  // Set to true when no data will be present. Used for empty blocks
  nothingness = false;

  // Set to true when it can be anything. Used for narrowing when you don't care about the insides of composite types
  anythingness = false;

  // Associates the type to a symbol
  symbol: string | null = null;

  // Return the first type that has an error or is pending, or the last one.
  static async combine(
    initialType: Type | Promise<Type>,
    ...types: CombineArg[]
  ): Promise<Type> {
    let lastNonErrorType = await initialType;
    if (lastNonErrorType.errorCause != null || lastNonErrorType.pending) {
      return lastNonErrorType;
    }
    for await (const type of types) {
      const resultingType =
        typeof type === 'function'
          ? await lastNonErrorType.mapType(type)
          : type;
      if (resultingType.errorCause != null || resultingType.pending) {
        return resultingType;
      }
      lastNonErrorType = resultingType;
    }

    return lastNonErrorType;
  }

  /** Return the first non-error type */
  static async either(...types: Array<Promise<Type> | Type>): Promise<Type> {
    const notErrored = (await Promise.all(types)).find((t) => !t.errorCause);
    return notErrored ?? types[0];
  }

  mapType(fn: (t: Type | Promise<Type>) => Type | Promise<Type>) {
    if (this.errorCause) {
      return this;
    } else {
      return fn(this);
    }
  }

  inNode(node: AST.Node) {
    return produce(this, (newType) => {
      newType.node = node;
    });
  }

  withErrorCause(error: InferError | string): Type {
    const { node, errorCause } = this;

    if (errorCause) {
      return this;
    } else {
      return t.impossible(error, node);
    }
  }

  expected(expected: Type | string): Promise<Type> | Type {
    return this.mapType(() =>
      this.withErrorCause(InferError.expectedButGot(expected, this))
    );
  }

  // Type assertions -- these return a new type possibly with an error
  sameAs(other: Type | Promise<Type>): Promise<Type> | Type {
    return sameAs(this, other);
  }

  isScalar(type: PrimitiveTypeName): Promise<Type> | Type {
    return isScalar(this, type);
  }

  isColumn(): Promise<Type> | Type {
    return isColumn(this);
  }

  isTable(): Promise<Type> | Type {
    return isTable(this);
  }

  isTableOrRow(): Promise<Type> | Type {
    return isTableOrRow(this);
  }

  reduced(): Promise<Type> | Type {
    return reduced(this);
  }

  reducedToLowest(): Promise<Type> | Type {
    return reducedToLowest(this);
  }

  withAtParentIndex(): Promise<Type> | Type {
    return withAtParentIndex(this);
  }

  withMinimumColumnCount(colCount = 1): Promise<Type> | Type {
    return withMinimumColumnCount(this, colCount);
  }

  isPrimitive(): Promise<Type> | Type {
    return isPrimitive(this);
  }

  isRange(): Promise<Type> | Type {
    return isRange(this);
  }

  getRangeOf(): Promise<Type> | Type {
    return getRangeOf(this);
  }

  isTimeQuantity(): Promise<Type> | Type {
    return isTimeQuantity(this);
  }

  isDate(specificity?: Time.Specificity): Promise<Type> | Type {
    return isDate(this, specificity);
  }

  multiplyUnit(withUnits: Unit[] | null): Promise<Type> | Type {
    return multiplyUnit(this, withUnits);
  }

  divideUnit(divideBy: Unit[] | number | null): Promise<Type> | Type {
    return divideUnit(this, divideBy);
  }

  sharePercentage(other: Type) {
    return sharePercentage(this, other);
  }
}
