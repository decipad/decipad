/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-param-reassign */
import { resource } from '@decipad/backend-resources';
import { maximumPermissionType } from '@decipad/graphqlresource';
import {
  pads,
  permissions as servicePermissions,
  subscriptions,
} from '@decipad/services';
import {
  queryAccessibleResources,
  removeAllPermissionsFor,
} from '@decipad/services/permissions';
import { notifyAllWithAccessTo } from '@decipad/services/pubsub';
import { create as createWorkspace2 } from '@decipad/services/workspaces';
import tables from '@decipad/tables';
import { byDesc, isInternalEmail } from '@decipad/utils';
import { UserInputError } from 'apollo-server-lambda';
import { isAuthorized, loadUser, requireUser } from '../authorization';
import {
  cancelSubscriptionFromWorkspaceId,
  getWorkspaceSubscription,
} from '../workspaceSubscriptions/subscription.helpers';
import { getWorkspaceMembersCount } from './workspace.helpers';
import { workspaceResource } from './workspaceResource';
import { withSubscriptionSideEffects } from './workspaceStripeEffects';
import type {
  GraphqlContext,
  PermissionType,
  Resolvers,
  Role,
  RoleAccess,
  User,
  UserAccess,
  Workspace,
  WorkspaceAccess,
  WorkspaceQuery,
  WorkspaceQueryInput,
} from '@decipad/graphqlserver-types';
import type {
  PermissionRecord,
  QueryRecord,
  WorkspaceNumberRecord,
  WorkspaceRecord,
} from '@decipad/backendtypes';
import by from 'libs/graphqlresource/src/utils/by';
import { padResource } from '../pads/padResource';
import Boom from '@hapi/boom';
import {
  createTestWorkspaceSubscription,
  getPlanInfoFromStripe,
  maybeThrowForbidden,
} from './helpers';
import { getBoolean } from '@decipad/backend-utils';
import { nanoid } from 'nanoid';

const workspaces = resource('workspace');

type NonNullableProperties<T> = {
  [P in keyof T]-?: NonNullable<T[P]>;
};

async function getUsersFromRole(
  userRolePermissions: Array<PermissionRecord>
): Promise<Array<UserAccess>> {
  const data = await tables();

  const users = await Promise.all(
    userRolePermissions.map(async (r): Promise<UserAccess | undefined> => {
      const user = await data.users.get({ id: r.user_id });
      if (!user) {
        return undefined;
      }

      return {
        userId: user.id,
        user: user as User,
        permission: r.type,
        canComment: getBoolean(r.can_comment),
      };
    })
  );

  return users.filter((u): u is UserAccess => u != null);
}

async function getUsersFromRoles(
  roleKeys: Array<string>
): Promise<Array<UserAccess>> {
  const data = await tables();

  const allRoleUsers = await Promise.all(
    roleKeys.map(async (r) => {
      const { Items: userRolePermissions } = await data.permissions.query({
        IndexName: 'byResource',
        KeyConditionExpression: 'resource_uri = :resource_uri',
        ExpressionAttributeValues: {
          ':resource_uri': r,
        },
      });

      return getUsersFromRole(userRolePermissions);
    })
  );

  return allRoleUsers.flat();
}

function WorkspaceRecordToWorkspace(
  workspaceRecord: WorkspaceRecord
): Workspace {
  return {
    ...workspaceRecord,
    createdAt:
      workspaceRecord.createdAt == null
        ? undefined
        : workspaceRecord.createdAt * 1000,
    /* These fields are gathered by sub-resolvers */
    // membersCount: 0,
    // pads: {
    //   items: [],
    //   count: 0,
    //   hasNextPage: false,
    // },
    // secrets: [],
    // sections: [],
  } as unknown as Workspace;
}

function isLocalOrDev(): boolean {
  const url = process.env.DECI_APP_URL_BASE;
  const stagingRegex = /^https:\/\/\d+\.decipadstaging\.com/;

  return (
    url == null ||
    url.startsWith('http://localhost') ||
    url.startsWith('http://127.0.0.1') ||
    url.startsWith('https://dev.decipad.com') ||
    url.startsWith('https://next.decipad.com') ||
    stagingRegex.test(url)
  );
}

const dbGetWorkspaceById = async (
  workspaceId: string,
  context: GraphqlContext
) => {
  await workspaces.expectAuthorizedForGraphql({
    context,
    recordId: workspaceId,
    minimumPermissionType: 'READ',
  });

  const data = await tables();
  const dbWorkspaces = await data.workspaces.get({ id: workspaceId });
  if (dbWorkspaces == null) {
    return null;
  }

  // Note: we return some dummy data for type safety.
  // But the relevant processing is done at the end of this file.
  // in computed properties.
  return WorkspaceRecordToWorkspace(dbWorkspaces);
};

const getWorkspaceById: NonNullable<
  NonNullable<Resolvers['Query']>['getWorkspaceById']
> = async (_, { id }, context) => dbGetWorkspaceById(id, context);

const resolvers: Resolvers = {
  Query: {
    getWorkspaceById,

    async workspaces(_, __, context, info) {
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

      const myWorkspaces = (
        await Promise.all(
          permissions.map((p) =>
            getWorkspaceById({}, { id: p.resource_id }, context, info)
          )
        )
      )
        .filter((w): w is Workspace => w != null)
        .map((w) => {
          // small hack to handle existing workspaces
          if (!w.plan) {
            w.plan = w.isPremium ? 'pro' : 'free';
          }
          return w;
        });

      return myWorkspaces.sort(byDesc('name'));
    },
  },

  Mutation: {
    async shareWorkspaceWithEmail(parent, args, context) {
      const sub = await getWorkspaceSubscription(args.id);
      if (sub == null) {
        throw Boom.unauthorized('Cannot share in a free workspace');
      }

      if (!['WRITE', 'ADMIN'].includes(args.permissionType)) {
        Boom.unauthorized(
          'To be part of a workspace, the invited members need to be an editor or admin'
        );
      }

      const workspace = await getWorkspaceById(
        parent,
        args,
        context,
        {} as any
      );

      if (!workspace?.plan || workspace?.plan === 'free') {
        throw Boom.unauthorized('Cannot invite editors to a free workspace');
      }
      const wsMembersCount = await getWorkspaceMembersCount(args.id);
      // we cannot rely on the nr of editors from `sub` because legacy subscriptions won't have this info
      const stripePlan = await getPlanInfoFromStripe(workspace?.plan || '');

      const nrOfEditorSeats = Number(stripePlan.metadata.editors);

      if (wsMembersCount >= nrOfEditorSeats) {
        throw Boom.unauthorized('Cannot invite more editors to the workspace');
      }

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

      const resources = await servicePermissions.queryAccessibleResources({
        userId: user.id,
        resourceType: 'workspaces',
        parentResourceUri: null,
      });

      //
      // Let's check if the user has access to a workspace WITHOUT a subscription.
      // A workspace without subscription = a free workspace.
      //
      // And a free workspace can only have 1 member, meaning this workspace must
      // be the users own workspace.
      //

      const workspaceSubscriptions = await Promise.all(
        resources.map((r) => subscriptions.getWsSubscription(r.id))
      );

      const hasFreeWorkspace = workspaceSubscriptions.some(
        (w) => w === undefined
      );

      const isInternal = isInternalEmail(user.email);
      maybeThrowForbidden({ isInternal, hasFreeWorkspace });

      const dbRecord = await createWorkspace2(workspace, user);

      if (isLocalOrDev() && workspace.name.includes('@n1n.co')) {
        if (
          workspace.name.includes('plus') ||
          workspace.name.includes('personal')
        ) {
          dbRecord.isPremium = true;
          await createTestWorkspaceSubscription(user, dbRecord.id, 'personal');
        } else if (
          workspace.name.includes('business') ||
          workspace.name.includes('team')
        ) {
          dbRecord.isPremium = true;
          await createTestWorkspaceSubscription(user, dbRecord.id, 'team');
        }
      }

      return WorkspaceRecordToWorkspace(dbRecord);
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

    async upsertWorkspaceNumber(_, { workspaceId, workspaceNumber }, context) {
      await workspaces.expectAuthorizedForGraphql({
        context,
        recordId: workspaceId,
        minimumPermissionType: 'ADMIN',
      });

      const data = await tables();

      if (!workspaceNumber.name) {
        throw Boom.badRequest('Needs workspace number name');
      }

      const id = `${workspaceId}/${workspaceNumber.name}`;

      const workspaceNumberRecord: WorkspaceNumberRecord = {
        id,
        name: workspaceNumber.name,
        encoding: workspaceNumber.encoding,
        origin: workspaceNumber.origin,
        workspace_id: workspaceId,
      };

      await data.workspacenumbers.put(workspaceNumberRecord);

      return dbGetWorkspaceById(workspaceId, context);
    },

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async upsertWorkspaceQuery(_, { id, workspaceId, queryInput }, context) {
      const data = await tables();

      const workspace = await data.workspaces.get({ id: workspaceId });
      if (workspace == null) {
        throw Boom.notFound('This workspace does not exist');
      }

      const queryId = id ?? nanoid();

      if (id == null) {
        if (
          queryInput.name == null ||
          queryInput.query == null ||
          queryInput.granularity == null ||
          queryInput.description == null ||
          queryInput.targetQuery == null
        ) {
          throw Boom.badRequest(
            'When creating a query, none of the queryInput fields can be empty'
          );
        }

        const record: QueryRecord = {
          id: queryId,
          workspace_id: workspaceId,
          ...(queryInput as NonNullableProperties<WorkspaceQueryInput>),
        };

        await data.queries.put(record);
        return dbGetWorkspaceById(workspaceId, context) as any;
      }

      for (const [k, v] of Object.entries(queryInput)) {
        if (v == null) {
          delete queryInput[k as keyof WorkspaceQueryInput];
        }
      }

      const existingRecord = await data.queries.get({ id: queryId });
      if (existingRecord == null) {
        throw Boom.badRequest('No existing record could be found.');
      }

      const record: QueryRecord = {
        ...existingRecord,
        ...queryInput,
      };

      await data.queries.put(record);
      return record as WorkspaceQuery;
    },
  },

  Workspace: {
    async roles(workspace, _, context) {
      const user = requireUser(context);
      const data = await tables();
      let roles;

      const workspaceResourceName = `/workspaces/${workspace.id}`;
      if (await isAuthorized(workspaceResourceName, context, 'ADMIN')) {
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
          parentResourceUri: workspaceResourceName,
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

      const roleAccess = roles.sort(byDesc('name'));

      return roleAccess as unknown as Array<Role>;
    },

    async access(workspace) {
      const workspaceResourceName = `/workspaces/${workspace.id}`;
      const data = await tables();
      const permissions = (
        await data.permissions.query({
          IndexName: 'byResource',
          KeyConditionExpression: 'resource_uri = :resource_uri',
          ExpressionAttributeValues: {
            ':resource_uri': workspaceResourceName,
          },
        })
      ).Items;

      const roleAccesses = permissions
        .filter((p) => p.role_id !== 'null')
        .map(
          (p): RoleAccess => ({
            roleId: p.role_id,
            permission: p.type,
            canComment: getBoolean(p.can_comment),
            role: {} as unknown as Role, // Subresolver will catch this
          })
        )
        .sort(by('permission'));

      const rolelessUsers = permissions
        .filter((p) => p.user_id !== 'null' && p.role_id === 'null')
        .map(
          (p): UserAccess => ({
            userId: p.user_id,
            permission: p.type,
            canComment: getBoolean(p.can_comment),
          })
        )
        .sort(by('permission'));

      const roleResourceKeys = roleAccesses.map((r) => `/roles/${r.roleId}`);

      const users = await getUsersFromRoles(roleResourceKeys);

      return {
        id: workspace.id,
        roles: roleAccesses,
        users: [...rolelessUsers, ...users],
      } as unknown as WorkspaceAccess;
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

      const pagedPadsItems = pagedDbPads.items.map(padResource.toGraphql);

      return {
        ...pagedDbPads,
        items: pagedPadsItems,
      };
    },

    async workspaceNumbers(workspace) {
      const data = await tables();

      const { Items: workspaceNumbers } = await data.workspacenumbers.query({
        IndexName: 'byWorkspace',
        KeyConditionExpression: 'workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':workspace_id': workspace.id,
        },
      });

      return workspaceNumbers.map((workspaceNumberRecord) => ({
        id: workspaceNumberRecord.id,
        name: workspaceNumberRecord.name,
        encoding: workspaceNumberRecord.encoding,
        origin: workspaceNumberRecord.origin ?? '',
      }));
    },

    async queries(workspace) {
      const data = await tables();

      const { Items: workspaceQueries } = await data.queries.query({
        IndexName: 'byWorkspace',
        KeyConditionExpression: 'workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':workspace_id': workspace.id,
        },
      });

      console.log('workspaceQueries', workspaceQueries);

      return workspaceQueries.map((query) => ({
        ...query,
        granularity: query.granularity as any,
      }));
    },
  },
};

export default resolvers;
