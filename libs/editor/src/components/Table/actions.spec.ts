import { TableData } from '../../types';
import {
  addColumn,
  addRow,
  changeCell,
  changeColumnName,
  changeColumnType,
  changeVariableName,
  getTableLength,
  removeRow,
  validateCellType,
} from './actions';

expect.addSnapshotSerializer({
  test: (val) =>
    typeof val.variableName === 'string' && Array.isArray(val.columns),
  print: (val) => stringifyTable(val as TableData),
});

const stringifyTable = (table: TableData) => {
  const emptify = (cell: string) => (cell === '' ? '"" ' : cell);

  const tableContents = Array.from(
    { length: getTableLength(table) },
    (_, rowIndex) => {
      return table.columns
        .map((column) =>
          column.cells ? emptify(column.cells[rowIndex]) : column.cells
        )
        .join(' | ')
        .trimEnd();
    }
  );

  return [
    table.columns
      .map((col) => emptify(col.columnName))
      .join(' | ')
      .trimEnd(),
    '-'.repeat(table.columns.length * 6 - 3),
    ...tableContents,
  ].join('\n');
};

const testTable: TableData = {
  variableName: 'Table',
  columns: [
    {
      columnKind: 'filled-in',
      columnName: 'Str',
      cellType: { kind: 'string' },
      cells: ['Hey'],
    },
    {
      columnKind: 'filled-in',
      columnName: 'Num',
      cellType: { kind: 'number', unit: null },
      cells: ['123'],
    },
  ],
};

it('changes the variable name', () => {
  expect(changeVariableName(testTable, 'newName')).toMatchObject({
    variableName: 'newName',
  });
});

it('can add columns', () => {
  expect(addColumn(testTable)).toMatchInlineSnapshot(`
    Str | Num | ""
    ---------------
    Hey | 123 | ""
  `);
});

it('can rename columns', () => {
  expect(changeColumnName(testTable, 1, 'NEW')).toMatchInlineSnapshot(`
    Str | NEW
    ---------
    Hey | 123
  `);
});

it('can change the column type and clear now-invalid data', () => {
  const stringAsNumber = changeColumnType(testTable, 0, {
    kind: 'number',
    unit: null,
  });
  expect(stringAsNumber.columns[0]).toMatchObject({
    cellType: { kind: 'number', unit: null },
  });
  expect(stringAsNumber).toMatchInlineSnapshot(`
    Str | Num
    ---------
    ""  | 123
  `);

  expect(changeColumnType(testTable, 1, { kind: 'string' }))
    .toMatchInlineSnapshot(`
    Str | Num
    ---------
    Hey | 123
  `);
});

it('validates a cell type', () => {
  expect(validateCellType({ kind: 'formula', source: '1' })).toEqual(true);

  expect(
    validateCellType({ kind: 'formula', source: 'Syntax ---/--- Error' })
  ).toEqual(false);
});

it('can remove rows from a table with more than one row', () => {
  const tableWithTwoRows = addRow(testTable);
  expect(removeRow(tableWithTwoRows, 0)).toMatchInlineSnapshot(`
    Str | Num
    ---------
    ""  | ""
  `);
  expect(removeRow(tableWithTwoRows, 1)).toMatchInlineSnapshot(`
    Str | Num
    ---------
    Hey | 123
  `);
});

it('does not remove the last row, clears instead', () => {
  expect(removeRow(testTable, 0)).toMatchInlineSnapshot(`
    Str | Num
    ---------
    ""  | ""
  `);
});

it('changes an individual cell', () => {
  const withDifferentCell = changeCell(testTable, {
    colIndex: 1,
    rowIndex: 0,
    newText: '999',
  });
  expect(withDifferentCell).toMatchInlineSnapshot(`
    Str | Num
    ---------
    Hey | 999
  `);
});

it('adds a row', () => {
  expect(addRow(testTable)).toMatchInlineSnapshot(`
    Str | Num
    ---------
    Hey | 123
    ""  | ""
  `);
});
