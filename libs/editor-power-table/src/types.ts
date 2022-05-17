import { Result, SerializedType } from '@decipad/computer';

export type ValueCell = Result.OneResult;
export interface RowLayout {
  value: ValueCell;
  type: SerializedType;
  rowSpan: number;
  rest: PowerTableDataLayout;
}
export type PowerTableDataLayout = RowLayout[];
