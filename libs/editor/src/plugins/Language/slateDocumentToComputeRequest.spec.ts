import { ParsedBlock, prettyPrintAST } from '@decipad/language';
import {
  ELEMENT_H1,
  ELEMENT_TABLE_INPUT,
  TableElement,
} from '@decipad/editor-types';
import { TableData } from '../../types';
import { slateDocumentToComputeRequest } from './slateDocumentToComputeRequest';

const testTableData: TableData = {
  variableName: 'TheTitle',
  columns: [
    {
      columnName: 'Col1',
      cellType: { kind: 'string' },
      cells: ['Hello', 'World'],
    },
    {
      columnName: 'Col2',
      cellType: { kind: 'number', unit: null },
      cells: ['123', '456'],
    },
    {
      columnName: 'Col3',
      cellType: { kind: 'date', date: 'year' },
      cells: ['2020', '2030'],
    },
  ],
};

const table: TableElement = {
  type: ELEMENT_TABLE_INPUT,
  id: 'the-table-id',
  tableData: testTableData,
  children: [{ text: '' }],
};

it('can find tables in the document', () => {
  const { program } = slateDocumentToComputeRequest([
    { type: ELEMENT_H1, id: 'h1id', children: [{ text: '' }] },
    table,
  ]);

  expect(prettyPrintAST((program[0] as ParsedBlock).block))
    .toMatchInlineSnapshot(`
    "(block
      (assign
        (def TheTitle)
        (table
          Col1 (column \\"Hello\\" \\"World\\")
          Col2 (column 123 456)
          Col3 (column (date year 2020) (date year 2030)))))"
  `);
});
