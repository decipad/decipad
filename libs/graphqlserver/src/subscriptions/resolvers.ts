import { resource } from '@decipad/backend-resources';
import {
  GraphqlContext,
  Workspace,
  WorkspaceSubscriptionRecord,
} from '@decipad/backendtypes';
import tables from '@decipad/tables';

const workspaces = resource('workspace');

const getWorkspaceSubscriptions = async (
  workspaceId: string,
  context: GraphqlContext
): Promise<WorkspaceSubscriptionRecord[]> => {
  await workspaces.expectAuthorizedForGraphql({
    context,
    recordId: workspaceId,
    minimumPermissionType: 'READ',
  });

  const data = await tables();
  return (
    await data.workspacesubscriptions.query({
      IndexName: 'byWorkspace',
      KeyConditionExpression: 'workspace_id = :workspace_id',
      ExpressionAttributeValues: {
        ':workspace_id': workspaceId,
      },
    })
  ).Items;
};

export default {
  // Query: {
  //   async getWorkspaceSubscriptions(
  //     _: unknown,
  //     { workspaceId }: { workspaceId: ID },
  //     context: GraphqlContext
  //   ): Promise<WorkspaceSubscriptionRecord[]> {
  //     return getWorkspaceSubscriptions(workspaceId, context);
  //   },
  // },

  Workspace: {
    async workspaceSubscriptions(
      workspace: Workspace,
      _: unknown,
      context: GraphqlContext
    ) {
      return getWorkspaceSubscriptions(workspace.id, context);
    },
  },
};
