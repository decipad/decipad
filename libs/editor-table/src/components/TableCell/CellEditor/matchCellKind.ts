import type { CellValueType } from '@decipad/editor-types';

export const matchCellKind =
  (kind?: string) => (cellType?: CellValueType | string) => {
    if (typeof cellType === 'string') return cellType === kind;
    return cellType
      ? cellType.kind === kind ||
          ('seriesType' in cellType && cellType.seriesType === kind)
      : false;
  };
