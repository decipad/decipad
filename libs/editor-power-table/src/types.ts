import { Result, SerializedType } from '@decipad/computer';

export type ValueCell = Result.Comparable;

export interface RowLayout {
  value: ValueCell;
  type: SerializedType;
  rest: RowLayout[];
  rowSpan: number;
}

export type PowerTableDataLayout = RowLayout[];
