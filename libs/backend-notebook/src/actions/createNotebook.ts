import { create as createNotebook } from '@decipad/services/notebooks';
import { ensurePrivateWorkspaceForUser } from '@decipad/services/workspaces';
import { Action, ActionParams } from './types';

export const removeElement: Action<'createNotebook'> = {
  summary: 'removes an existing element from the notebook',
  responses: {
    '200': {
      description: 'OK',
      schema: {
        type: 'object',
        properties: {
          createdNotebookId: {
            type: 'string',
          },
        },
        required: ['createdNotebookId'],
      },
    },
  },
  parameters: [
    {
      name: 'title',
      in: 'query',
      description: 'the title of the notebook you want to create',
      required: true,
      schema: {
        type: 'string',
      },
    },
  ],
  validateParams: (params): params is ActionParams<'createNotebook'> =>
    typeof params.elementId === 'string',
  requiresNotebook: false,
  handler: ({ elementId }, user) => {
    const workspace = await ensurePrivateWorkspaceForUser(user);
    createNotebook(workspace.id);
  },
};
