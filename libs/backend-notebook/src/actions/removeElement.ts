import { removeNodes } from '@udecode/plate';
import { Action, ActionParams } from './types';
import { matchElementId } from '../utils/matchElementId';

export const removeElement: Action<'removeElement'> = {
  summary: 'removes an existing element from the notebook',
  responses: {
    '200': {
      description: 'OK',
    },
  },
  validateParams: (params): params is ActionParams<'removeElement'> =>
    typeof params.elementId === 'string',
  handler: (editor, { elementId }) => {
    removeNodes(editor, { match: matchElementId(elementId as string) });
  },
};
