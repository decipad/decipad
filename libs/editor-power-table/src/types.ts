import { OneResult, SerializedType } from '@decipad/computer';

export type ColumnInput = OneResult[];
export type PowerTableInput = ColumnInput[];
export type ValueCell = OneResult;
export interface RowLayout {
  value: ValueCell;
  type: SerializedType;
  rowSpan: number;
  rest: PowerTableDataLayout;
}
export type PowerTableDataLayout = RowLayout[];
