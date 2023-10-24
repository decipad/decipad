import { removeNodes } from '@udecode/plate';
import { Action, ActionParams } from './types';
import { getTableById } from './utils/getTablebyId';
import { getTableColumnIndexByName } from './utils/getTableColumnIndexByName';

export const removeTableColumn: Action<'removeTableColumn'> = {
  summary: 'removes a column from a table',
  responses: {
    200: {
      description: 'OK',
    },
  },
  validateParams: (params): params is ActionParams<'removeTableColumn'> =>
    typeof params.tableId === 'string' && typeof params.columnName === 'string',
  handler: (editor, { tableId, columnName }) => {
    const [table, tablePath] = getTableById(editor, tableId);
    const headerIndex = getTableColumnIndexByName(table, columnName);
    const removeHeaderPath = [...tablePath, 1, headerIndex];
    removeNodes(editor, { at: removeHeaderPath });
  },
};
