import { badRequest, notFound, unauthorized } from '@hapi/boom';
import { resource } from '@decipad/backend-resources';
import type { PermissionType, User } from '@decipad/backendtypes';
import { parseBody } from '@decipad/backend-utils';
import type { Route } from '../utils/router';
import { createDataLake } from '../services/createDataLake';
import { getDataLake } from '../services/getDataLake';

const workspaces = resource('workspace');

const protectWorkspace = async (
  user: User | undefined,
  workspaceId: string,
  minimumPermissionType: PermissionType = 'READ'
) => {
  if (!user) {
    throw unauthorized('Unauthorized');
  }
  await workspaces.expectAuthorized({
    recordId: workspaceId,
    minimumPermissionType,
    user,
  });
};

export const routes = (): Route[] => [
  {
    method: 'GET',
    path: '/api/datalakes/:workspaceId',
    handler: async (req, user, params) => {
      const { workspaceId } = params;
      if (typeof workspaceId !== 'string') {
        throw badRequest('Invalid workspaceId');
      }
      await protectWorkspace(user, workspaceId);

      const dataLake = await getDataLake(workspaceId);
      if (!dataLake) {
        throw notFound('Data lake not found');
      }
      if (dataLake.state === 'pending') {
        throw notFound('Data lake not ready');
      }
      return dataLake;
    },
  },
  {
    method: 'POST',
    path: '/api/datalakes/create',
    handler: async (req, user) => {
      // // creates a data lake
      const { workspaceId } = await parseBody(req);
      if (typeof workspaceId !== 'string') {
        throw badRequest('Invalid workspaceId');
      }

      await protectWorkspace(user, workspaceId, 'ADMIN');

      await createDataLake({
        workspaceId,
      });

      return { ok: true };
    },
  },
];
