import { TableCellType } from '@decipad/editor-types';
import { RemoteComputer } from '@decipad/remote-computer';
import { N } from '@decipad/number';

export function formatCell(
  computer: RemoteComputer,
  cellType: TableCellType,
  text: string
): string {
  if (cellType.kind !== 'number' || cellType.unit == null) {
    return text;
  }

  const n = Number(text);
  const f = N(n);
  return `${f.toString()} ${computer.formatUnit(cellType.unit, f)}`;
}
