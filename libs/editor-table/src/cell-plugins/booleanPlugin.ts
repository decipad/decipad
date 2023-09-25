import type { CellPlugin } from '../types';
import { matchCellKind } from '../utils/matchCellKind';
import { TableCellBoolean } from '../components/TableCell/TableCellBoolean';

export const booleanPlugin: CellPlugin = {
  query: matchCellKind('boolean'),
  customCell: TableCellBoolean,
};
