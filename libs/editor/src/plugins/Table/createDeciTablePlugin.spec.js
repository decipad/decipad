import { createEditorPlugins } from '@udecode/plate';
import { Editor } from 'slate';
import { rowToStringType } from '../../utils/tableTypes';
import { createDeciTablePlugin } from './createDeciTablePlugin';

const normalize = (table) => {
  const editor = createEditorPlugins({
    plugins: [createDeciTablePlugin()],
  });
  editor.children = [table];

  Editor.normalize(editor, {
    force: true,
  });

  return stringifyTableChildren(editor.children);
};

const mockTable = (...children) => ({
  type: 'table',
  id: 'the-table',
  children,
});

const cells = (type, contents) =>
  contents.map((text) => ({ type, children: [{ text }] }));

const mockTitle = (...titles) => ({
  type: 'tr',
  attributes: { isTitle: true },
  children: titles.map((text) => ({ type: 'th', children: [{ text }] })),
});

const mockColumnNames = (...columnNames) => ({
  type: 'tr',
  attributes: { isColumnNames: true },
  children: cells('th', columnNames),
});

const mockData = (...contents) => ({
  type: 'tr',
  children: cells('td', contents),
});

const stringifyTableChildren = (children) => {
  if (children.length !== 1 || children[0].type !== 'table') {
    throw new Error("can only stringify [{ type: 'table'}]");
  }

  const [table] = children;

  const tableString = table.children
    .map((row) => {
      const paddedRowType = rowToStringType(row).padEnd(
        'columnNames '.length,
        ' '
      );
      const rowContents = row.children
        ?.map(
          (cell) =>
            cell?.children?.map((span) => span?.text ?? '').join('') ?? ''
        )
        ?.map((cellText) => cellText.padEnd(6))
        ?.join(' | ');
      return `${paddedRowType}: ${rowContents ?? '<empty row>'};`;
    })
    .join('\n');

  return `\n${tableString}\n`;
};

describe('Maintains table structure', () => {
  it('Adds a cell at the end of a row if one disappears', () => {
    expect(
      normalize(
        mockTable(
          mockTitle('Title'),
          mockColumnNames('Col1', 'Col2', 'Col3'),
          mockData('Data1', 'Data2')
        )
      )
    ).toMatchInlineSnapshot(`
      "
      title       : Title ;
      columnNames : Col1   | Col2   | Col3  ;
      data        : Data1  | Data2  |       ;
      "
    `);

    expect(
      normalize(
        mockTable(
          mockTitle('Title'),
          mockColumnNames('Col1', 'Col2'),
          mockData('Data1', 'Data2', 'Data3')
        )
      )
    ).toMatchInlineSnapshot(`
      "
      title       : Title ;
      columnNames : Col1   | Col2   |       ;
      data        : Data1  | Data2  | Data3 ;
      "
    `);
  });

  it('Adds a title TH if it disappears', () => {
    expect(
      normalize(
        mockTable(
          mockTitle(),
          mockColumnNames('Col1', 'Col2'),
          mockData('Data1', 'Data2')
        )
      )
    ).toMatchInlineSnapshot(`
      "
      title       :       ;
      columnNames : Col1   | Col2  ;
      data        : Data1  | Data2 ;
      "
    `);
  });

  it('Merges duplicate title TH', () => {
    expect(
      normalize(
        mockTable(
          mockTitle('Title1 ', 'Title2'),
          mockColumnNames('Col1', 'Col2'),
          mockData('Data1', 'Data2')
        )
      )
    ).toMatchInlineSnapshot(`
      "
      title       : Title1 Title2;
      columnNames : Col1   | Col2  ;
      data        : Data1  | Data2 ;
      "
    `);
  });

  it('Ensures there is a title TR, col names TR and one data TR', () => {
    expect(
      normalize(
        mockTable(
          mockColumnNames('Col1', 'Col2', 'Col3'),
          mockData('Data1', 'Data2', 'Data3')
        )
      )
    ).toMatchInlineSnapshot(`
      "
      title       :       ;
      columnNames : Col1   | Col2   | Col3  ;
      data        : Data1  | Data2  | Data3 ;
      "
    `);

    expect(
      normalize(
        mockTable(mockTitle('Title'), mockData('Data1', 'Data2', 'Data3'))
      )
    ).toMatchInlineSnapshot(`
      "
      title       : Title ;
      columnNames :        |        |       ;
      data        : Data1  | Data2  | Data3 ;
      "
    `);

    // Regen a table from nothing!
    expect(normalize(mockTable())).toMatchInlineSnapshot(`
      "
      title       :       ;
      columnNames :       ;
      data        :       ;
      "
    `);
  });
});
