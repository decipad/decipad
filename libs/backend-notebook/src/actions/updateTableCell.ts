import { insertText } from '@udecode/plate';
import { Action, ActionParams } from './types';
import { getTableById } from './utils/getTablebyId';
import { getTableColumnIndexByName } from './utils/getTableColumnIndexByName';

export const updateTableCell: Action<'updateTableCell'> = {
  summary: 'updates the content of a cell on a table',
  responses: {
    '200': {
      description: 'OK',
    },
  },
  validateParams: (params): params is ActionParams<'updateTableCell'> =>
    typeof params.tableId === 'string' &&
    typeof params.columnName === 'string' &&
    typeof params.rowIndex === 'number' &&
    typeof params.newCellContent === 'string',
  handler: (editor, { tableId, columnName, rowIndex, newCellContent }) => {
    const [table, tablePath] = getTableById(editor, tableId);
    const headerIndex = getTableColumnIndexByName(table, columnName);
    const updateCellIndex = [...tablePath, rowIndex + 2, headerIndex];
    insertText(editor, newCellContent, { at: updateCellIndex });
  },
};
