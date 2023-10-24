import { removeNodes } from '@udecode/plate';
import { Action, ActionParams } from './types';
import { getTableById } from './utils/getTablebyId';

export const removeTableRow: Action<'removeTableRow'> = {
  summary: 'removes a row from a table',
  responses: {
    '200': {
      description: 'OK',
    },
  },
  validateParams: (params): params is ActionParams<'removeTableRow'> =>
    typeof params.tableId === 'string' && typeof params.rowIndex === 'number',
  handler: (editor, { tableId, rowIndex }) => {
    const [, tablePath] = getTableById(editor, tableId);
    const removeRowIndex = [...tablePath, rowIndex + 2];
    removeNodes(editor, { at: removeRowIndex });
  },
};
