import { Range } from 'slate';
import { TableHeaderElement } from '@decipad/editor-types';
import { DECORATION_CELL_UNIT } from './constants';
import { TableColumn } from './hooks/useTable';

export interface DecorationCellUnit extends Range {
  [DECORATION_CELL_UNIT]: true;
  unitString: string;
}

export interface DragColumnItem {
  id: string;
  type?: string;
}

export type ColumnDndDirection = undefined | 'left' | 'right';

export interface TotalAggregationExpressions {
  sum: string;
}

export interface DropdownOption {
  id: string;
  value: string;
  focused: boolean;
}

export interface TableInfo {
  name: string;
  columns: TableColumn[];
  headers: TableHeaderElement[];
  rowCount: number;
}
