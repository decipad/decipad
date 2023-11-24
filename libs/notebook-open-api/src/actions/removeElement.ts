import { removeNodes } from '@udecode/plate-common';
import { z } from 'zod';
import { Action } from './types';
import { matchElementId } from '../utils/matchElementId';

export const removeElement: Action<'removeElement'> = {
  summary: 'removes an entire existing element from the notebook',
  parameterSchema: () =>
    z.object({
      elementId: z
        .string()
        .describe('the id of the element you want to remove'),
    }),
  requiresNotebook: true,
  returnsActionResultWithNotebookError: true,
  handler: (editor, { elementId }) => {
    removeNodes(editor, { match: matchElementId(elementId as string) });
  },
};
