import { GraphqlContext, ID, Pad } from '@decipad/backendtypes';
import tables, { allPages } from '@decipad/tables';
import { UserInputError } from 'apollo-server-lambda';
import { resource } from '@decipad/backend-resources';
import { isAuthenticatedAndAuthorized } from '../authorization';

const notebooks = resource('notebook');

export const movePad = async (
  _: unknown,
  { id, workspaceId }: { id: ID; workspaceId: ID },
  context: GraphqlContext
): Promise<Pad> => {
  const data = await tables();
  const pad = await data.pads.get({ id });

  if (!pad) {
    throw new UserInputError('No such pad');
  }

  const { resources } = await notebooks.expectAuthorizedForGraphql({
    context,
    recordId: id,
    minimumPermissionType: 'ADMIN',
  });

  const workspaceResource = `/workspaces/${workspaceId}`;
  await isAuthenticatedAndAuthorized(workspaceResource, context, 'WRITE');

  pad.workspace_id = workspaceId;
  await data.pads.put(pad);

  const query = {
    IndexName: 'byResource',
    KeyConditionExpression: 'resource_uri = :resource',
    ExpressionAttributeValues: {
      ':resource': resources[0],
    },
  };

  const allPermissions = await allPages(data.permissions, query);

  for await (const permission of allPermissions) {
    if (!permission) {
      continue;
    }
    if (permission.parent_resource_uri !== workspaceResource) {
      permission.parent_resource_uri = workspaceResource;
      await data.permissions.put(permission);
    }
  }

  return pad;
};
