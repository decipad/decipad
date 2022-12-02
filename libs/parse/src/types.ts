import { ColIndex, CellValueType, TableCellType } from '@decipad/editor-types';

export interface InferTableOptions {
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions?: Record<ColIndex, TableCellType>;
  doNotTryExpressionNumbersParse?: boolean;
}

export type SpreadsheetValue = Readonly<
  string | boolean | number | undefined | Record<string, string> | Array<string>
>;

export type SpreadsheetRow = SpreadsheetValue[];

export type SpreadsheetColumn = SpreadsheetValue[];

export interface Sheet {
  values: SpreadsheetColumn[];
}

export interface CoercibleType {
  type: CellValueType;
  coerced?: string;
}

// dates

export type DateGranularity =
  | 'millisecond'
  | 'second'
  | 'minute'
  | 'hour'
  | 'day'
  | 'month'
  | 'year';

export type DateFormat = string;
