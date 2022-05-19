import {
  GraphqlContext,
  ID,
  PageInput,
  PermissionRecord,
  Workspace,
  WorkspaceInput,
  WorkspaceRecord,
} from '@decipad/backendtypes';
import {
  queryAccessibleResources,
  removeAllPermissionsFor,
} from '@decipad/services/permissions';
import { notifyAllWithAccessTo, subscribe } from '@decipad/services/pubsub';
import { create as createWorkspace2 } from '@decipad/services/workspaces';
import tables from '@decipad/tables';
import { UserInputError } from 'apollo-server-lambda';
import assert from 'assert';
import {
  isAuthenticatedAndAuthorized,
  isAuthorized,
  loadUser,
  requireUser,
} from '../authorization';
import by from '../utils/by';
import paginate from '../utils/paginate';

export default {
  Query: {
    async getWorkspaceById(
      _: unknown,
      { id }: { id: ID },
      context: GraphqlContext
    ): Promise<WorkspaceRecord | undefined> {
      const data = await tables();
      const workspace = await data.workspaces.get({ id });
      if (!workspace?.isPublic) {
        const resource = `/workspaces/${id}`;
        await isAuthenticatedAndAuthorized(resource, context, 'READ');
      }

      return workspace;
    },

    async workspaces(
      _: unknown,
      __: unknown,
      context: GraphqlContext
    ): Promise<WorkspaceRecord[]> {
      const user = loadUser(context);
      if (!user) {
        return [];
      }
      const data = await tables();

      const permissions = (
        await data.permissions.query({
          IndexName: 'byUserId',
          KeyConditionExpression:
            'user_id = :user_id and resource_type = :resource_type',
          ExpressionAttributeValues: {
            ':user_id': user.id,
            ':resource_type': 'workspaces',
          },
        })
      ).Items;

      const workspaces = [];

      for (const permission of permissions) {
        // TODO should we use Promise.all?
        // eslint-disable-next-line no-await-in-loop
        const workspace = await data.workspaces.get({
          id: permission.resource_id,
        });
        if (workspace) {
          workspaces.push(workspace);
        }
      }

      return workspaces.sort(by('name'));
    },
  },

  Mutation: {
    async createWorkspace(
      _: unknown,
      { workspace }: { workspace: WorkspaceInput },
      context: GraphqlContext
    ): Promise<WorkspaceRecord> {
      const user = requireUser(context);
      return createWorkspace2(workspace, user);
    },

    async updateWorkspace(
      _: unknown,
      { id, workspace }: { id: ID; workspace: WorkspaceInput },
      context: GraphqlContext
    ) {
      const resource = `/workspaces/${id}`;
      await isAuthenticatedAndAuthorized(resource, context, 'WRITE');

      const data = await tables();
      const previousWorkspace = await data.workspaces.get({ id });
      if (!previousWorkspace) {
        throw new UserInputError('No such workspace');
      }

      const newWorkspace = { ...previousWorkspace, ...workspace };
      await data.workspaces.put(newWorkspace);

      await notifyAllWithAccessTo<WorkspaceRecord>(
        resource,
        'workspacesChanged',
        {
          updated: [
            {
              id,
              ...workspace,
            },
          ],
        }
      );

      return newWorkspace;
    },

    async removeWorkspace(
      _: unknown,
      { id }: { id: ID },
      context: GraphqlContext
    ) {
      await isAuthenticatedAndAuthorized(`/workspaces/${id}`, context, 'ADMIN');

      const data = await tables();
      const roles = (
        await data.workspaceroles.query({
          IndexName: 'byWorkspaceId',
          KeyConditionExpression: 'workspace_id = :workspace_id',
          ExpressionAttributeValues: {
            ':workspace_id': id,
          },
        })
      ).Items;

      // TODO should we use Promise.all?
      /* eslint-disable no-await-in-loop */
      for (const role of roles) {
        await data.workspaceroles.delete({ id: role.id });
        await removeAllPermissionsFor(`/roles/${role.id}`);
      }
      /* eslint-enable no-await-in-loop */

      await removeAllPermissionsFor(`/workspaces/${id}`);
    },
  },

  Subscription: {
    workspacesChanged: {
      async subscribe(_: unknown, __: unknown, context: GraphqlContext) {
        assert(context.subscriptionId, 'context does not have subscriptionId');
        assert(context.connectionId, 'context does not have connectionId');
        const user = requireUser(context);
        return subscribe({
          subscriptionId: context.subscriptionId,
          connectionId: context.connectionId,
          user,
          type: 'workspacesChanged',
        });
      },
    },
  },

  Workspace: {
    async roles(workspace: Workspace, _: unknown, context: GraphqlContext) {
      const user = requireUser(context);
      const data = await tables();
      let roles;

      const workspaceResource = `/workspaces/${workspace.id}`;
      if (await isAuthorized(workspaceResource, context, 'ADMIN')) {
        roles = (
          await data.workspaceroles.query({
            IndexName: 'byWorkspaceId',
            KeyConditionExpression: 'workspace_id = :workspace_id',
            ExpressionAttributeValues: {
              ':workspace_id': workspace.id,
            },
          })
        ).Items;
      } else {
        roles = [];
        const roleResources = await queryAccessibleResources({
          userId: user.id,
          resourceType: 'roles',
          parentResourceUri: workspaceResource,
        });

        for (const roleResource of roleResources) {
          // TODO should we use Promise.all?
          // eslint-disable-next-line no-await-in-loop
          const role = await data.workspaceroles.get({
            id: roleResource.id,
          });
          if (role) {
            roles.push(role);
          }
        }
      }

      return roles.sort(by('name'));
    },

    async pads(
      workspace: Workspace,
      { page }: { page: PageInput },
      context: GraphqlContext
    ) {
      const user = loadUser(context);

      if (user) {
        const query = {
          IndexName: 'byUserId',
          KeyConditionExpression:
            'user_id = :user_id and resource_type = :resource_type',
          FilterExpression: 'parent_resource_uri = :parent_resource_uri',
          ExpressionAttributeValues: {
            ':user_id': user.id,
            ':resource_type': 'pads',
            ':parent_resource_uri': `/workspaces/${workspace.id}`,
          },
        };

        const data = await tables();

        return paginate(
          data.permissions,
          query,
          page,
          async (permission: PermissionRecord) => {
            return data.pads.get({ id: permission.resource_id });
          }
        );
      }
      const query = {
        IndexName: 'byWorkspace',
        KeyConditionExpression: 'workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':workspace_id': workspace.id,
        },
      };

      const data = await tables();

      return paginate(data.pads, query, page);
    },
  },
};
