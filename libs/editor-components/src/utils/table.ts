import { ELEMENT_TABLE_INPUT, TableElement } from '@decipad/editor-types';
import { insertNodes, TDescendant, TEditor } from '@udecode/plate';
import { Path } from 'slate';
import { requirePathBelowBlock } from '@decipad/editor-utils';

const tableElement: Omit<TableElement, 'id'> = {
  type: ELEMENT_TABLE_INPUT,
  tableData: {
    variableName: '',
    columns: [
      {
        columnName: '',
        cells: ['', '', ''],
        cellType: { kind: 'string' },
        aggregations: ['top', 'uniq'],
      },
    ],
  },
  children: [{ text: '' }],
};

export const insertTableBelow = (editor: TEditor, path: Path): void => {
  insertNodes<TDescendant>(editor, tableElement, {
    at: requirePathBelowBlock(editor, path),
  });
};
