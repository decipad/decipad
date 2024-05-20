// eslint-disable-next-line no-restricted-imports
import { immerable } from 'immer';
import type { Unit } from '@decipad/language-units';
import type { AST, IInferError, Time } from '.';

export type PrimitiveTypeName = 'number' | 'string' | 'boolean';

export class Type {
  [immerable] = true;

  node: AST.Node | null = null;
  errorCause: IInferError | null = null;

  type: PrimitiveTypeName | null = null;
  unit: Unit.Unit[] | null = null;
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
  rowCount?: number;
  delegatesIndexTo?: string | null;

  rowIndexName: string | null = null;
  rowCellTypes: Type[] | null = null;
  rowCellNames: string[] | null = null;

  // Functions are impossible types with functionness = true
  functionness = false;
  functionName: string | undefined;
  functionArgNames: string[] | undefined;
  functionBody: AST.Block | undefined;
  functionScopeDepth: number | undefined;

  tree: Type[] | undefined;

  // Set to true when the type is still pending inference
  pending = false;

  // Set to true when no data will be present. Used for empty blocks
  nothingness = false;

  // Set to true when it can be anything. Used for narrowing when you don't care about the insides of composite types
  anythingness = false;

  // Associates the type to a symbol
  symbol: string | null = null;
}
