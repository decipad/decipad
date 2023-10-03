import type { CellPlugin } from '../types';
import { matchCellKind } from '../matchCellKind';
import { TableDataFormula } from '../TableDataFormula';

export const formulaPlugin: CellPlugin = {
  query: matchCellKind('table-formula'),
  // Do not show formula results in non-user cells
  userContentOnly: true,
  customCell: TableDataFormula,
};
