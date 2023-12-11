import { TableCellElement } from '@decipad/editor-types';
import { CellEditorDefaultRef } from './types';

export const TABLE_CELL_TO_CELL_EDITOR: WeakMap<
  TableCellElement,
  CellEditorDefaultRef
> = new WeakMap();
