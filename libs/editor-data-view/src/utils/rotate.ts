import type { Element } from './types';

const maxCellsPerRow = <TElement>(table: Array<Element<TElement>>[]): number =>
  table.reduce((count, row) => Math.max(count, row.length), 0);

export const rotate = <TElement>(
  table: Array<Element<TElement>>[]
): Array<Element<TElement>>[] => {
  const cellsPerRow = maxCellsPerRow(table);
  let colIndex = 0;
  const result = [];
  while (colIndex < cellsPerRow) {
    const newRow: Array<Element<TElement>> = [];
    for (const row of table) {
      const cell = row[colIndex];
      if (cell) {
        newRow.push(cell);
      }
    }
    result.push(newRow);
    colIndex += 1;
  }
  return result;
};
