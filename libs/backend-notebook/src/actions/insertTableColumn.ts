import { insertNodes } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { ELEMENT_TH, TableHeaderElement } from '@decipad/editor-types';
import { Action, ActionParams } from './types';
import { getTableById } from './utils/getTablebyId';

export const insertTableColumn: Action<'insertTableColumn'> = {
  summary: 'inserts am empty column in an existing table',
  responses: {
    '200': {
      description: 'OK',
      schemaName: 'TableHeaderElement',
    },
  },
  validateParams: (params): params is ActionParams<'insertTableColumn'> =>
    typeof params.tableId === 'string' && typeof params.columnName === 'string',
  handler: (editor, { tableId, columnName }) => {
    const [table, tablePath] = getTableById(editor, tableId);
    const headerRow = table.children[1];
    const insertHeaderPath = [...tablePath, 1, headerRow.children.length];

    const newHeader: TableHeaderElement = {
      type: ELEMENT_TH,
      id: nanoid(),
      cellType: {
        kind: 'anything',
      },
      children: [{ text: columnName }],
    };

    insertNodes(editor, [newHeader], { at: insertHeaderPath });
    return newHeader;
  },
};
