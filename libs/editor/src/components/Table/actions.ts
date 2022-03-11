import { produce } from 'immer';
import { parseOneExpression } from '@decipad/language';
import { getDefined } from '@decipad/utils';
import type { TableCellType, TableData, FormulaColumn } from '../../types';
import { parseCell } from '../../utils/parseCell';

// We'll be reassigning parameters this entire file, since it's all immer.
/* eslint-disable no-param-reassign */
export const changeVariableName = produce(
  (data: TableData, newName: string) => {
    data.variableName = newName;
  }
);

export const getTableColumnsLength = (data: TableData): number =>
  data.columns.length;

export const getTableLength = (data: TableData): number =>
  getDefined(data.columns[0].cells, 'first column is never a formula').length;

export const addColumn = produce((data: TableData) => {
  data.columns.push({
    columnKind: 'filled-in',
    columnName: '',
    cellType: { kind: 'string' },
    cells: Array.from({ length: getTableLength(data) }, () => ''),
  });
});

const validateCell = (cellType: TableCellType, text: string) =>
  parseCell(cellType, text) != null;

export const changeColumnType = produce(
  (data: TableData, columnIndex: number, newType: TableCellType) => {
    const column = data.columns[columnIndex];
    column.cellType = newType;

    if (newType.kind === 'formula') {
      // no cell data in formula columns
      (column as FormulaColumn).cells = null;
    }

    if (column.cells == null) {
      return;
    }

    // Validate existing data
    for (let i = 0; i < column.cells.length; i += 1) {
      if (!validateCell(newType, column.cells[i])) {
        column.cells[i] = '';
      }
    }
  }
);

export const validateCellType = (cellType: TableCellType): boolean => {
  if (cellType.kind === 'formula') {
    try {
      const parsed = parseOneExpression(cellType.source);
      if (parsed) {
        return true;
      }
    } catch {
      // Ignore syntax error
    }
    return false;
  }
  return true;
};

export const changeColumnName = produce(
  (data: TableData, columnIndex: number, newName: string) => {
    data.columns[columnIndex].columnName = newName;
  }
);

export const removeColumn = produce((data: TableData, columnIndex: number) => {
  // Can't remove the last standing column
  if (getTableColumnsLength(data) > 1) {
    // TODO: make sure a formula column is never the first column
    data.columns.splice(columnIndex, 1);
  }
});

export const removeRow = produce((data: TableData, rowIndex: number) => {
  if (getTableLength(data) === 1) {
    // Remove not the last one
    for (const { cells } of data.columns) {
      if (cells != null) {
        cells[0] = '';
      }
    }
  } else {
    for (const { cells } of data.columns) {
      if (cells != null) {
        cells.splice(rowIndex, 1);
      }
    }
  }
});

interface ChangeCellOptions {
  colIndex: number;
  rowIndex: number;
  newText: string;
}
export const changeCell = produce(
  (data: TableData, { colIndex, rowIndex, newText }: ChangeCellOptions) => {
    const column = data.columns[colIndex];
    if (column.columnKind === 'filled-in') {
      column.cells[rowIndex] = newText;
    }
  }
);

export const addRow = produce((data: TableData) => {
  data.columns.forEach((col) => {
    if (col.columnKind === 'filled-in') {
      col.cells.push('');
    }
  });
});
