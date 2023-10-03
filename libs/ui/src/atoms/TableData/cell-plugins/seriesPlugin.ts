import type { CellPlugin } from '../types';
import { matchCellKind } from '../matchCellKind';

export const seriesPlugin: CellPlugin = {
  query: matchCellKind('series'),
  userContentOnly: true,
  useEditable: (editable, { path }) => {
    if (!editable || !path) return false;
    const rowIndex = path[path.length - 2];
    return rowIndex === 2;
  },
};
