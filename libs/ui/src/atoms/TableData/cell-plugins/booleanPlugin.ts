import type { CellPlugin } from '../types';
import { matchCellKind } from '../matchCellKind';
import { TableDataBoolean } from '../TableDataBoolean';

export const booleanPlugin: CellPlugin = {
  query: matchCellKind('boolean'),
  userContentOnly: false,
  customCell: TableDataBoolean,
};
