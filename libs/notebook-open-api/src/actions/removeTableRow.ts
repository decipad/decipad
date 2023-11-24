import { removeNodes } from '@udecode/plate-common';
import { z } from 'zod';
import { Action } from './types';
import { getTableById } from './utils/getTablebyId';

export const removeTableRow: Action<'removeTableRow'> = {
  summary: 'removes a row from a table',
  parameterSchema: () =>
    z.object({
      tableId: z
        .string()
        .describe('the id of the table you want to insert remove a row from'),
      rowIndex: z
        .number()
        .int()
        .describe('the index of the row you want to remove. starts at 0'),
    }),
  requiresNotebook: true,
  returnsActionResultWithNotebookError: true,
  handler: (editor, { tableId, rowIndex }) => {
    const [, tablePath] = getTableById(editor, tableId);
    const removeRowIndex = [...tablePath, rowIndex + 2];
    removeNodes(editor, { at: removeRowIndex });
  },
};
