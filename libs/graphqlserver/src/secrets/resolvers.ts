import {
  GraphqlContext,
  ID, SecretRecord, Workspace
} from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { resource } from '@decipad/backend-resources';

const workspaces = resource('workspace');
const secrets = resource('secret');

export default {
  Query: {
    async getWorkspaceSecrets(
      _: unknown,
      { workspaceId }: { workspaceId: ID },
      context: GraphqlContext
    ): Promise<SecretRecord[]> {
      await workspaces.expectAuthorizedForGraphql({
        context,
        recordId: workspaceId,
        minimumPermissionType: 'READ',
      });

      const data = await tables();
      return (
        await data.secrets.query({
          IndexName: 'byWorkspace',
          KeyConditionExpression: 'workspace_id = :workspace_id',
          ExpressionAttributeValues: {
            ':workspace_id': workspaceId,
          },
        })
      ).Items;
    },
  },

  Mutation: {
    async createSecret: (_: unknown, { workspaceId, secret}, context: GraphqlContext): Promise<SecretRecord> {
      await workspaces.expectAuthorizedForGraphql({context, recordId: workspaceId, minimumPermissionType: 'ADMIN'});
      const name = secret.
      const newSecret: SecretRecord =
    },

  },

  Workspace: {
    async secrets(workspace: Workspace, _: unknown, context: GraphqlContext) {

    },
  },
};
