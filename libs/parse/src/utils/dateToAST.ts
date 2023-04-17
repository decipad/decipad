import { AST } from '@decipad/computer';
import { CellValueType } from '@decipad/editor-types';
import { astNode } from './astNode';

export const dateToAST = (
  cellType: CellValueType,
  asDate: Date | undefined
) => {
  const parts: AST.Date['args'] = [];

  (() => {
    parts.push('year', asDate && BigInt(asDate.getUTCFullYear()));
    if (cellType.kind === 'date' && cellType.date === 'year') return;

    parts.push('month', asDate && BigInt(asDate.getUTCMonth() + 1));
    if (cellType.kind === 'date' && cellType.date === 'month') return;

    parts.push('day', asDate && BigInt(asDate.getUTCDate()));
    if (cellType.kind === 'date' && cellType.date === 'day') return;

    parts.push('hour', asDate && BigInt(asDate.getUTCHours()));
    parts.push('minute', asDate && BigInt(asDate.getUTCMinutes()));
  })();

  return astNode('date', ...parts);
};
