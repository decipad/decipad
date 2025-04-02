import { resource } from '@decipad/backend-resources';
import type { PermissionType, User } from '@decipad/backendtypes';
import { notFound, unauthorized } from '@hapi/boom';
import { badRequest } from '@hapi/boom';
import { tables } from '@decipad/tables';
import { queryWorkspace } from '../services/queryWorkspace';

const workspaces = resource('workspace');

export const protectWorkspace = async (
  user: User | undefined,
  workspaceId: unknown,
  minimumPermissionType: PermissionType = 'READ'
): Promise<string> => {
  if (!user) {
    throw unauthorized('Unauthorized');
  }
  if (typeof workspaceId !== 'string') {
    throw badRequest('Invalid workspaceId');
  }
  await workspaces.expectAuthorized({
    recordId: workspaceId,
    minimumPermissionType,
    user,
  });

  return workspaceId;
};
export const protectNotebook = async (
  user: User | undefined,
  notebookId: unknown,
  minimumPermissionType: PermissionType = 'READ'
): Promise<[notebookId: string, workspaceId: string]> => {
  if (!user) {
    throw unauthorized('Unauthorized');
  }
  if (typeof notebookId !== 'string') {
    throw badRequest('Invalid notebookId');
  }
  const data = await tables();
  const notebook = await data.pads.get({ id: notebookId });
  if (!notebook) {
    throw notFound('Notebook not found');
  }
  const workspaceId = notebook.workspace_id;
  if (!workspaceId) {
    throw badRequest('Notebook has no workspace');
  }
  await protectWorkspace(user, workspaceId, minimumPermissionType);
  return [notebookId, workspaceId];
};

export async function getWorkspace(notebookId: string, user: User | undefined) {
  const [, workspaceId] = await protectNotebook(user, notebookId, 'READ');

  const overrideWorkspaceId =
    process.env.DATALAKE_OVERRIDE_DECI_WORKSPACE_ID ?? workspaceId;

  return overrideWorkspaceId;
}

export async function getWorkspaceQuery(
  notebookId: string,
  requestBody: Record<string, unknown>,
  user: User | undefined
) {
  const workspaceId = await getWorkspace(notebookId, user);

  return queryWorkspace(workspaceId, requestBody);
}
