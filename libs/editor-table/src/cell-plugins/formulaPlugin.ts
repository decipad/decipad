import type { CellPlugin } from '../types';
import { matchCellKind } from '../utils/matchCellKind';
import { TableCellFormula } from '../components/TableCell/TableCellFormula';

export const formulaPlugin: CellPlugin = {
  query: matchCellKind('table-formula'),
  customCell: TableCellFormula,
};
