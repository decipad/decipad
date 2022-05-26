import { Result, SerializedType, Interpreter } from '@decipad/computer';

// Row layout

export type ValueCell = Result.Comparable;

export interface DataGroup {
  value?: ValueCell;
  type?: SerializedType;
  children: DataGroup[];
  restColumns?: Result.Result[];
}

export type PowerTableDataLayout = DataGroup[];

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
