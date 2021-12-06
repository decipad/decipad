import { User, WorkspaceRecord } from '@decipad/backendtypes';
import tables from '@decipad/services/tables';
import { create } from './create';
import { publicWorkspaceNameFor } from '../users';

export async function ensurePublicWorkspaceForUser(
  user: User
): Promise<WorkspaceRecord> {
  const data = await tables();
  const publicWorkspaces = (
    await data.workspaces.query({
      IndexName: 'byUserId',
      KeyConditionExpression:
        'user_id = :user_id AND resource_type = :resource_type',
      FilterExpression: 'isPublic = :isPublic',
      ExpressionAttributeValues: {
        ':user_id': user.id,
        ':resource_type': 'workspaces',
        ':isPublic': true,
      },
    })
  ).Items;
  if (publicWorkspaces.length > 0) {
    return publicWorkspaces[0];
  }

  return create(
    {
      name: publicWorkspaceNameFor(user),
      isPublic: true,
    },
    user
  );
}
