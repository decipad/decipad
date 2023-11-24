import { z } from 'zod';
import { Action } from './types';
import { getElementById as getElementById2 } from './utils/getElementById';

export const getElementById: Action<'getElementById'> = {
  summary: 'fetches an element from the notebook with the given id',
  response: {
    schemaName: 'AnyElement',
  },
  parameterSchema: () =>
    z.object({
      elementId: z
        .string()
        .describe('the id of the element you want to retrieve'),
    }),
  requiresNotebook: true,
  handler: (editor, { elementId }) => getElementById2(editor, elementId)[0],
};
