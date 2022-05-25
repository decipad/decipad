import { Result, SerializedType, Interpreter } from '@decipad/computer';

// Row layout

export type ValueCell = Result.Comparable;

export interface RowLayout {
  headerRowSpan: number;
  smartRowRowSpan: number;
  value: ValueCell;
  type: SerializedType;
  rest: RowLayout[];
  restColumns: Result.Result[];
  firstRow?: number;
  lastRow?: number;
}

export type PowerTableDataLayout = RowLayout[];

// Data

export type ColumnNames = string[];
export type ColumnTypes = SerializedType[];
export type Columns = [ColumnNames, ColumnTypes, Interpreter.ResultTable];

// Aggregations

export type AggregationKind =
  | 'min'
  | 'max'
  | 'average'
  | 'median'
  | 'sum'
  | 'span'
  | 'frequency';

export type Aggregator = (input: Result.Result) => Result.Result | undefined;
