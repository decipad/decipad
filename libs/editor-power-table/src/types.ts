import { Result, SerializedType, Interpreter } from '@decipad/computer';

// Row layout

export type ValueCell = Result.Comparable;
export interface SmartRowColumn {
  type: SerializedType;
  value: Result.ColumnLike<Result.Comparable>;
}

export interface SmartRowElement {
  elementType: 'smartrow';
  type?: never;
  value?: never;
  children: DataGroup[];
  column: SmartRowColumn;
  columnIndex: number;
}

export interface DataGroupElement {
  elementType: 'group';
  type?: SerializedType;
  value?: ValueCell;
  children: DataGroup[];
  column?: never;
  columnIndex: number;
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

export type Aggregator = (input: SmartRowColumn) => Result.Result | undefined;
