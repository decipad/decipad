import { resource } from '@decipad/backend-resources';
import { maximumPermissionType } from '@decipad/graphqlresource';
import { pads } from '@decipad/services';
import { removeAllPermissionsFor } from '@decipad/services/permissions';
import { notifyAllWithAccessTo, subscribe } from '@decipad/services/pubsub';
import { create as createWorkspace2 } from '@decipad/services/workspaces';
import tables from '@decipad/tables';
import { byDesc } from '@decipad/utils';
import { UserInputError } from 'apollo-server-lambda';
import assert from 'assert';
import { loadUser, requireUser } from '../authorization';
import { cancelSubscriptionFromWorkspaceId } from '../workspaceSubscriptions/subscription.helpers';
import { getWorkspaceMembersCount } from './workspace.helpers';
import { workspaceResource } from './workspaceResource';
import { withSubscriptionSideEffects } from './workspaceStripeEffects';
import {
  PagedPadResult,
  PermissionType,
  Resolvers,
  Workspace,
  WorkspaceAccess,
} from '@decipad/graphqlserver-types';
import { WorkspaceRecord } from '@decipad/backendtypes';

const workspaces = resource('workspace');

function WorkspaceRecordToWorkspace(
  workspaceRecord: WorkspaceRecord
): Workspace {
  return {
    ...workspaceRecord,
    /* These fields are gathered by sub-resolvers */
    membersCount: 0,
    pads: {
      items: [],
      count: 0,
      hasNextPage: false,
    },
    secrets: [],
    sections: [],
  } satisfies Workspace;
}

const getWorkspaceById: NonNullable<
  NonNullable<Resolvers['Query']>['getWorkspaceById']
> = async (_, { id }, context) => {
  await workspaces.expectAuthorizedForGraphql({
    context,
    recordId: id,
    minimumPermissionType: 'READ',
  });

  const data = await tables();
  const dbWorkspaces = await data.workspaces.get({ id });
  if (dbWorkspaces == null) {
    return null;
  }

  // Note: we return some dummy data for type safety.
  // But the relevant processing is done at the end of this file.
  // in computed properties.
  return WorkspaceRecordToWorkspace(dbWorkspaces);
};

const resolvers: Resolvers = {
  Query: {
    getWorkspaceById,

    async workspaces(_, __, context) {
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

      const workspaces = (
        await Promise.all(
          permissions.map((p) =>
            getWorkspaceById({}, { id: p.resource_id }, context, {} as any)
          )
        )
      )
        .filter((w): w is Workspace => w != null)
        .map((w) => {
          if (w.name.includes('@n1n.co')) {
            w.isPremium = true;
          }
          return w;
        });

      return workspaces.sort(byDesc('name'));
    },
  },

  Mutation: {
    async shareWorkspaceWithEmail(parent, args, context) {
      return WorkspaceRecordToWorkspace(
        await withSubscriptionSideEffects(workspaceResource.shareWithEmail)(
          parent,
          args,
          context
        )
      );
    },
    async unshareWorkspaceWithUser(parent, args, context) {
      return WorkspaceRecordToWorkspace(
        await withSubscriptionSideEffects(workspaceResource.unshareWithUser)(
          parent,
          args,
          context
        )
      );
    },
    async createWorkspace(_, { workspace }, context) {
      const user = requireUser(context);
      return WorkspaceRecordToWorkspace(
        await createWorkspace2(workspace, user)
      );
    },

    async updateWorkspace(_, { id, workspace }, context) {
      const { resources } = await workspaces.expectAuthorizedForGraphql({
        context,
        recordId: id,
        minimumPermissionType: 'WRITE',
      });

      const data = await tables();
      const previousWorkspace = await data.workspaces.get({ id });
      if (!previousWorkspace) {
        throw new UserInputError('No such workspace');
      }

      const newWorkspace: WorkspaceRecord = {
        ...previousWorkspace,
        ...workspace,
      };
      await data.workspaces.put(newWorkspace);

      await notifyAllWithAccessTo<WorkspaceRecord>(
        resources,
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

      return WorkspaceRecordToWorkspace(newWorkspace);
    },

    async removeWorkspace(_, { id }, context) {
      const { resources } = await workspaces.expectAuthorizedForGraphql({
        context,
        recordId: id,
        minimumPermissionType: 'ADMIN',
      });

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

      const workspace = await data.workspaces.get({ id });

      if (workspace?.isPremium) {
        await cancelSubscriptionFromWorkspaceId(context.event, id);
      }

      // TODO should we use Promise.all?
      /* eslint-disable no-await-in-loop */
      for (const role of roles) {
        await data.workspaceroles.delete({ id: role.id });
        await removeAllPermissionsFor(`/roles/${role.id}`);
      }
      /* eslint-enable no-await-in-loop */

      await removeAllPermissionsFor(resources[0]);

      return true;
    },
  },

  Subscription: {
    // TODO
    workspacesChanged: {
      async subscribe(_, __, context) {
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
    async access(workspace) {
      return {
        id: workspace.id,
        /* Roles and users are fetched using their correct resolvers, not here. */
        roles: [],
        users: [],
      } satisfies WorkspaceAccess;
    },

    async membersCount(workspace: Workspace) {
      return getWorkspaceMembersCount(workspace.id);
    },

    async myPermissionType(parent, _, context) {
      const workspaceResourceName = `/workspaces/${parent.id}`;
      const data = await tables();
      const { user } = context;
      const secret =
        context.event.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
      const FilterExpression = [
        user ? 'user_id = :user_id' : '',
        secret ? 'secret = :secret' : '',
      ]
        .filter(Boolean)
        .join(' OR ');
      const ExpressionAttributeValues: Record<string, string> = {
        ':resource_uri': workspaceResourceName,
      };
      if (user) {
        ExpressionAttributeValues[':user_id'] = user.id;
      }
      if (secret) {
        ExpressionAttributeValues[':secret'] = secret;
      }

      if (user || secret) {
        const permissions = (
          await data.permissions.query({
            IndexName: 'byResource',
            KeyConditionExpression: 'resource_uri = :resource_uri',
            FilterExpression,
            ExpressionAttributeValues,
          })
        ).Items;

        return (maximumPermissionType(permissions) as PermissionType) ?? null;
      }
      return undefined;
    },

    async pads(workspace, { page }) {
      const pagedDbPads = await pads.getWorkspaceNotebooks({
        workspaceId: workspace.id,
        page: {
          maxItems: page.maxItems,
          cursor: page.cursor ?? null,
        },
      });

      const pagedPadsItems = pagedDbPads.items as PagedPadResult['items'];

      return {
        ...pagedDbPads,
        items: pagedPadsItems,
      };
    },
  },
};

export default resolvers;
