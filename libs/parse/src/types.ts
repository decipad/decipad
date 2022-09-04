import { SerializedType } from '@decipad/computer';
import { ColIndex, TableCellType } from '@decipad/editor-types';

export interface InferTableOptions {
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions?: Record<ColIndex, TableCellType>;
}

export type SpreadsheetValue = string | boolean | number;

export type SpreadsheetRow = SpreadsheetValue[];

export type SpreadsheetColumn = SpreadsheetValue[];

export interface Sheet {
  values: SpreadsheetColumn[];
}

export interface CoercibleType {
  type: SerializedType;
  coerced: string;
}
