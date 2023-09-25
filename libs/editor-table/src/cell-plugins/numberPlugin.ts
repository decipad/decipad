import { useMemo } from 'react';
import { useComputer } from '@decipad/react-contexts';
import type { CellPlugin } from '../types';
import { matchCellKind } from '../utils/matchCellKind';

export const numberPlugin: CellPlugin = {
  query: matchCellKind('number'),
  useTextAlign: () => 'right',
  useTransformValue: (value, { cellType }) => {
    const computer = useComputer();

    const unit: string | undefined = useMemo(() => {
      if (
        cellType?.kind === 'number'
        && cellType.unit
        && value
        && !Number.isNaN(Number(value))
      ) {
        return computer.formatUnit(cellType.unit);
      }

      if (cellType?.kind === 'constant') {
        return cellType.constant.name;
      }

      return undefined;
    }, [cellType, value, computer]);

    return unit ? `${value} ${unit}` : value;
  },
};
