import { Result, SerializedType, Interpreter } from '@decipad/computer';

// Row layout

export type ValueCell = Result.Comparable;

export interface SmartRowElement {
  elementType: 'smartrow';
  children: [];
  type?: never;
  value?: never;
}

export interface DataGroupElement {
  elementType: 'group';
  value?: ValueCell;
  type?: SerializedType;
  children: DataGroup[];
}

export type DataGroup = DataGroupElement | SmartRowElement;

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
