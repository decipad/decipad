import { ParsedBlock, prettyPrintAST } from '@decipad/language';
import { TableData } from '../../utils/tableTypes';
import { TABLE_INPUT } from '../../utils/elementTypes';
import { SlateNode } from './common';
import { slateDocumentToComputeRequest } from './slateDocumentToComputeRequest';

// Can't use apache arrow in jest
jest.mock('@apache-arrow/es5-cjs', () => ({}));

const testTableData: TableData = {
  variableName: 'TheTitle',
  columns: [
    {
      columnName: 'Col1',
      cellType: 'string',
      cells: ['Hello', 'World'],
    },
    {
      columnName: 'Col2',
      cellType: 'number',
      cells: ['123', '456'],
    },
    {
      columnName: 'Col3',
      cellType: 'date/year',
      cells: ['2020', '2030'],
    },
  ],
};

const table = {
  type: TABLE_INPUT,
  id: 'the-table-id',
  tableData: testTableData,
  children: [],
};

it('can find tables in the document', () => {
  const { program } = slateDocumentToComputeRequest([
    table as unknown as SlateNode,
  ]);

  expect(prettyPrintAST((program[0] as ParsedBlock).block))
    .toMatchInlineSnapshot(`
    "(block
      (assign
        (def TheTitle)
        (table
          Col1 (column \\"Hello\\" \\"World\\")
          Col2 (column {\\"s\\":\\"1\\",\\"n\\":\\"123\\",\\"d\\":\\"1\\"} {\\"s\\":\\"1\\",\\"n\\":\\"456\\",\\"d\\":\\"1\\"})
          Col3 (column (date year 2020) (date year 2030)))))"
  `);
});
