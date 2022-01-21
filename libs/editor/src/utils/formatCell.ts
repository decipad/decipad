import Fraction from '@decipad/fraction';
import { deserializeUnit, stringifyUnits } from '@decipad/language';
import { TableCellType } from './tableTypes';

export function formatCell(cellType: TableCellType, text: string): string {
  if (cellType.kind !== 'number' || cellType.unit == null) {
    return text;
  }

  const n = Number(text);
  // Fraction will throw if `text` is not a valid number.
  const f = new Fraction(Number.isNaN(n) ? 0 : n);
  return `${f.toString()} ${stringifyUnits(deserializeUnit(cellType.unit), f)}`;
}
