/* eslint-disable no-param-reassign */
import { Result } from '@decipad/computer';
import { ImportResult, SheetMeta } from '../types';

const neighbourDiffs = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
] as const;

export interface Island {
  firstCol: number;
  firstRow: number;
  lastCol: number;
  lastRow: number;
}

const makeIsland = (col: number, row: number): Island => {
  return {
    firstCol: col,
    lastCol: col,
    firstRow: row,
    lastRow: row,
  };
};

const extendIsland = (
  island: Island,
  newCol: number,
  newRow: number
): Island => {
  if (newCol < island.firstCol) {
    island.firstCol = newCol;
  }
  if (newCol > island.lastCol) {
    island.lastCol = newCol;
  }
  if (newRow < island.firstRow) {
    island.firstRow = newRow;
  }
  if (newRow > island.lastRow) {
    island.lastRow = newRow;
  }
  return island;
};

type TableData = Result.Result<'table'>['value'];

type Cell = TableData[number][number];

const isEmpty = (cell: Cell) => {
  return cell != null;
};

const islandToResult =
  (sheet: Result.Result<'table'>) =>
  (island: Island): Result.Result => ({
    type: {
      ...sheet.type,
      columnNames: sheet.type.columnNames.slice(
        island.firstCol,
        island.lastCol + 1
      ),
      columnTypes: sheet.type.columnTypes.slice(
        island.firstCol,
        island.lastCol + 1
      ),
    },
    value: sheet.value
      .filter(
        (_, columnIndex) =>
          columnIndex >= island.firstCol && columnIndex <= island.lastCol
      )
      .map((column) => column.slice(island.firstRow, island.lastRow + 1)),
  });

const partition = (imported: ImportResult): ImportResult[] => {
  if (imported.result.type.kind !== 'table') {
    return [];
  }
  const sheet = imported.result as Result.Result<'table'>;
  const columnCount = sheet.type.columnTypes.length;
  const rowCount = Math.max(...sheet.value.map((col) => col.length));
  const visited = Array.from({ length: columnCount }).map(() =>
    Array.from({ length: rowCount })
  );
  const { value: sheetColumns } = sheet;

  const islands: Island[] = [];

  const visitNeighbours = (col: number, row: number, currentIsland: Island) => {
    for (const diff of neighbourDiffs) {
      const nextCol = col + diff[0];
      const nextRow = row + diff[1];
      if (nextCol >= 0 && nextRow >= 0 && !visited[nextCol][nextRow]) {
        visited[nextCol][nextRow] = true;
        if (!isEmpty(sheetColumns[nextCol]?.[nextRow])) {
          visitNeighbours(
            nextCol,
            nextRow,
            extendIsland(currentIsland, nextCol, nextRow)
          );
        }
      }
    }
  };

  for (let col = 0; col < columnCount; col += 1) {
    for (let row = 0; row < rowCount; row += 1) {
      if (!visited[col][row]) {
        const island = makeIsland(col, row);
        islands.push(island);
        visitNeighbours(col, row, island);
      }
    }
  }

  return islands.map((island, islandIndex) => {
    const result = islandToResult(sheet)(island);
    return {
      result,
      meta: {
        importedAt: new Date(),
        title: `Island ${islandIndex}`,
        sourceUrl: 
      },
    };
  });
};

export const findAllIslands = (sheet: ImportResult): ImportResult[] => {
  const { type } = sheet.result;
  if (type.kind !== 'table') {
    return [sheet];
  }

  return partition(sheet);
};
