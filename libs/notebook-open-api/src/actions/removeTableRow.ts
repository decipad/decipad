import { removeNodes, hasNode } from '@udecode/plate-common';
import { z } from 'zod';
import { notAcceptable } from '@hapi/boom';
import { Action } from './types';
import { getTableById } from './utils/getTablebyId';

export const removeTableRow: Action<'removeTableRow'> = {
  summary: 'removes a row from a table',
  parameters: {
    tableId: {
      description: 'the id of the table you want to insert remove a row from',
      required: true,
      schema: {
        type: 'string',
      },
    },
    rowIndex: {
      description: 'the index of the row you want to remove. starts at 0',
      required: true,
      schema: {
        type: 'number',
      },
    },
  },
  parameterSchema: () =>
    z.object({
      tableId: z.string(),
      rowIndex: z.number().int(),
    }),
  requiresNotebook: true,
  returnsActionResultWithNotebookError: true,
  handler: (editor, { tableId, rowIndex }) => {
    const [, tablePath] = getTableById(editor, tableId);
    const removeRowIndex = [...tablePath, rowIndex + 2];
    if (!hasNode(editor, removeRowIndex)) {
      throw notAcceptable('no such row');
    }
    removeNodes(editor, { at: removeRowIndex });
  },
};
