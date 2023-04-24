import { immerable, produce } from 'immer';
import { PromiseOrType } from '@decipad/utils';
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

type CombineArg = PromiseOrType<Type> | ((t: Type) => PromiseOrType<Type>);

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
  static async either(...types: Array<PromiseOrType<Type>>): Promise<Type> {
    const notErrored = (await Promise.all(types)).find((t) => !t.errorCause);
    return notErrored ?? types[0];
  }

  mapType(fn: (t: Type) => Type | Promise<Type>) {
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

  expected(expected: Type | string): PromiseOrType<Type> {
    return this.mapType(() =>
      this.withErrorCause(InferError.expectedButGot(expected, this))
    );
  }

  // Type assertions -- these return a new type possibly with an error
  sameAs(other: Type | Promise<Type>): PromiseOrType<Type> {
    return sameAs(this, other);
  }

  isScalar(type: PrimitiveTypeName): PromiseOrType<Type> {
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

  withMinimumColumnCount(colCount = 1): PromiseOrType<Type> {
    return withMinimumColumnCount(this, colCount);
  }

  isPrimitive(): PromiseOrType<Type> {
    return isPrimitive(this);
  }

  isRange(): PromiseOrType<Type> {
    return isRange(this);
  }

  getRangeOf(): PromiseOrType<Type> {
    return getRangeOf(this);
  }

  isTimeQuantity(): PromiseOrType<Type> {
    return isTimeQuantity(this);
  }

  isDate(specificity?: Time.Specificity): PromiseOrType<Type> {
    return isDate(this, specificity);
  }

  multiplyUnit(withUnits: Unit[] | null): PromiseOrType<Type> {
    return multiplyUnit(this, withUnits);
  }

  divideUnit(divideBy: Unit[] | number | null): PromiseOrType<Type> {
    return divideUnit(this, divideBy);
  }

  sharePercentage(other: Type): PromiseOrType<Type> {
    return sharePercentage(this, other);
  }
}
