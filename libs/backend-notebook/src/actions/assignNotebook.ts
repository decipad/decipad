import { CustomAction } from '@decipad/notebook-open-api';
import { z } from 'zod';
import { ServerSideNotebookApi } from '../types';
import { create } from '@decipad/services/permissions';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';

/**
 * After AI has created a notebook, it needs to assign it to a user.
 */
export const assignNotebook: CustomAction<
  Parameters<ServerSideNotebookApi['assignNotebook']>[0],
  ReturnType<ServerSideNotebookApi['assignNotebook']>
> = {
  summary: 'assigns a notebook to a user',
  parameters: {
    notebookId: {
      description: 'The ID of the notebook you want to assign',
      required: true,
      schema: {
        type: 'string',
      },
    },
    userId: {
      description: 'The ID of the user to assign the notebook to',
      required: true,
      schema: {
        type: 'string',
      },
    },
  },
  response: {
    schema: {
      type: 'object',
      properties: {
        assigned: {
          type: 'boolean',
        },
      },
    },
  },
  parameterSchema: () =>
    z.object({
      title: z.string(),
    }),
  requiresNotebook: false,
  requiresRootEditor: false,
  handler: async ({ notebookId, userId }) => {
    const { permissions, pads } = await tables();

    const perms = (
      await permissions.query({
        IndexName: 'byUserId',
        KeyConditionExpression:
          'user_id = :user_id and resource_type = :resource_type',
        ExpressionAttributeValues: {
          ':user_id': userId,
          ':resource_type': 'workspaces',
        },
      })
    ).Items;

    if (perms.length === 0) {
      throw Boom.badRequest('User has no workspaces');
    }

    const pad = await pads.get({ id: notebookId });
    if (pad == null) {
      throw Boom.badRequest('Notebook does not exist');
    }

    const firstWorkspaceId = perms[0].resource_id;

    await pads.put({
      ...pad,
      workspace_id: firstWorkspaceId,
      gist: undefined,
      isPublic: false,
    });

    await create({
      userId,
      givenByUserId: userId,
      resourceType: 'pads',
      resourceId: notebookId,
      type: 'ADMIN',
      canComment: true,
    });

    return {
      assigned: true,
    };
  },
};
