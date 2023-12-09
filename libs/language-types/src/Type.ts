// eslint-disable-next-line no-restricted-imports
import type { PromiseOrType } from '@decipad/utils';
import type { AST, Time } from '.';
import { InferError } from './InferError';
import type { Unit } from './Unit';

export type PrimitiveTypeName = 'number' | 'string' | 'boolean';

export interface Type {
  node: AST.Node | null;
  errorCause: InferError | null;

  type: PrimitiveTypeName;
  unit: Unit[] | null;
  numberFormat: AST.NumberFormat | null;
  numberError: 'month-day-conversion' | null;

  date: Time.Specificity | null;

  rangeOf: Type | null;

  // Indices (columns, tables, imported tables)
  indexName: string | null;
  indexedBy: string | null;

  // Column
  cellType: Type | null;
  atParentIndex: number | null;

  // Table
  columnTypes: Type[] | null;
  columnNames: string[] | null;
  rowCount?: number;
  delegatesIndexTo?: string | null;

  rowIndexName: string | null;
  rowCellTypes: Type[] | null;
  rowCellNames: string[] | null;

  // Functions are impossible types with functionness = true
  functionness: boolean;
  functionName: string | undefined;
  functionArgCount: number | undefined;

  // Set to true when the type is still pending inference
  pending: boolean;

  // Set to true when no data will be present. Used for empty blocks
  nothingness: boolean;

  // Set to true when it can be anything. Used for narrowing when you don't care about the insides of composite types
  anythingness: boolean;

  // Associates the type to a symbol
  symbol: string | null;

  mapType: (this: Type, fn: (t: Type) => PromiseOrType<Type>) => Promise<Type>;

  inNode: (this: Type, node: AST.Node) => Type;

  withErrorCause: (this: Type, error: InferError | string) => Type;

  expected: (this: Type, expected: Type | string) => Promise<Type>;

  // Type assertions -- these return a new type possibly with an error
  sameAs: (this: Type, other: Type | Promise<Type>) => Promise<Type>;

  isNothing: (this: Type) => Promise<Type>;

  isScalar: (this: Type, type: PrimitiveTypeName) => Promise<Type>;

  isColumn: (this: Type) => Promise<Type>;

  isTable: (this: Type) => Promise<Type>;

  isTableOrRow: (this: Type) => Promise<Type>;

  reduced: (this: Type) => Promise<Type>;

  reducedToLowest: (this: Type) => Promise<Type>;

  withAtParentIndex: (this: Type) => Promise<Type>;

  withMinimumColumnCount: (this: Type, colCount?: number) => Promise<Type>;

  isPrimitive: (this: Type) => Promise<Type>;

  isRange: (this: Type) => Promise<Type>;

  getRangeOf: (this: Type) => Promise<Type>;

  isTimeQuantity: (this: Type) => Promise<Type>;

  isDate: (this: Type, specificity?: Time.Specificity) => Promise<Type>;

  multiplyUnit: (this: Type, withUnits: Unit[] | null) => Promise<Type>;

  divideUnit: (this: Type, divideBy: Unit[] | number | null) => Promise<Type>;

  sharePercentage: (this: Type, other: Type) => Promise<Type>;
}
