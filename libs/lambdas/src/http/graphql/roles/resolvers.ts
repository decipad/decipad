import arc from '@architect/functions';
import { nanoid } from 'nanoid';
import { ForbiddenError, UserInputError } from 'apollo-server-lambda';
import { ID,
  GraphqlContext,
  RoleInput,
  RoleRecord,
  PermissionType,
  PermissionRecord,
} from '../../../types';
import tables from '../../../services/tables';
import allPages from '../../../services/tables/all-pages';
import { check, isAuthorized } from '../authorization';
import timestamp from '../../../common/timestamp';
import { auth as authConfig, app as appConfig } from '../../../config';

const { urlBase } = appConfig();
const { inviteExpirationSeconds } = authConfig();

export default {
  Mutation: {
    async createRole(
      _: any,
      { role }: { role: RoleInput },
      context: GraphqlContext
    ): Promise<RoleRecord> {
      const workspaceResource = `/workspaces/${role.workspaceId}`;
      await check(workspaceResource, context, 'ADMIN');

      const newRole = {
        id: nanoid(),
        name: role.name,
        workspace_id: role.workspaceId,
      };

      const data = await tables();
      await data.workspaceroles.create(newRole);
      return newRole;
    },

    async removeRole(
      _: any,
      { roleId }: { roleId: ID },
      context: GraphqlContext
    ) {
      const data = await tables();
      const role = await data.workspaceroles.get({ id: roleId });
      if (!role) {
        throw new UserInputError('no such user');
      }

      if (role.system) {
        throw new UserInputError('cannot remove a system role');
      }

      const roleResource = `/roles/${role.id}`;
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      if (
        !(await isAuthorized(roleResource, context, 'WRITE')) &&
        !(await isAuthorized(workspaceResource, context, 'ADMIN'))
      ) {
        throw new ForbiddenError('Forbidden');
      }

      const permissions = (
        await data.permissions.query({
          IndexName: 'byResource',
          KeyConditionExpression: 'resource_uri = :resource_uri',
          ExpressionAttributeValues: {
            ':resource_uri': roleResource,
          },
        })
      ).Items;

      if (permissions.length > 0) {
        throw new ForbiddenError('Cannot remove role that has users in');
      }

      await data.workspaceroles.delete({ id: roleId });
      return true;
    },

    async inviteUserToRole(
      _: any,
      {
        roleId,
        userId,
        permission,
      }: { roleId: ID; userId: ID; permission: PermissionType },
      context: GraphqlContext
    ) {
      const data = await tables();
      const role = await data.workspaceroles.get({ id: roleId });
      if (!role) {
        throw new UserInputError('no such role');
      }

      const workspaceResource = `/workspaces/${role.workspace_id}`;
      const user = await check(workspaceResource, context, 'ADMIN');

      const invitedUser = await data.users.get({ id: userId });
      if (!invitedUser) {
        throw new UserInputError('no such user');
      }

      const workspace = await data.workspaces.get({ id: role.workspace_id });
      if (!workspace) {
        throw new UserInputError('no such workspace');
      }

      const newInviteForRole = {
        id: nanoid(),
        permission_id: `/users/${userId}/roles/${roleId}/roles/${roleId}`,
        resource_type: 'roles',
        resource_id: roleId,
        user_id: userId,
        role_id: roleId,
        invited_by_user_id: user.id,
        permission,
        parent_resource_uri: workspaceResource,
        expires_at: timestamp() + inviteExpirationSeconds,
      };

      await data.invites.create(newInviteForRole);

      const newInviteForWorkspace = {
        id: nanoid(),
        permission_id: `/users/${userId}/roles/${roleId}${workspaceResource}`,
        resource_type: 'workspaces',
        resource_id: workspace.id,
        user_id: userId,
        role_id: roleId,
        invited_by_user_id: user.id,
        permission,
        expires_at: timestamp() + inviteExpirationSeconds,
      };

      await data.invites.create(newInviteForWorkspace);

      const invites = [newInviteForRole, newInviteForWorkspace];
      const inviteIdsForURL = invites.map((i) => i.id).join(',');
      const inviteAcceptLink = `${urlBase}/api/invites/${inviteIdsForURL}/accept`;

      await arc.queues.publish({
        name: 'sendemail',
        payload: {
          template: 'workspace-invite',
          from: user,
          to: invitedUser,
          workspace,
          inviteAcceptLink: inviteAcceptLink,
        },
      });

      return invites;
    },

    async removeUserFromRole(
      _: any,
      { roleId, userId }: { roleId: ID; userId: ID },
      context: GraphqlContext
    ) {
      const data = await tables();
      const role = await data.workspaceroles.get({ id: roleId });
      if (!role) {
        throw new UserInputError('no such role');
      }

      const roleResource = `/roles/${role.id}`;
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      if (
        !(await isAuthorized(roleResource, context, 'WRITE')) &&
        !(await isAuthorized(workspaceResource, context, 'ADMIN'))
      ) {
        throw new ForbiddenError('Forbidden');
      }

      await removeUserFromRole({ role, userId });

      return true;
    },

    async removeSelfFromRole(
      _: any,
      { roleId }: { roleId: ID },
      context: GraphqlContext
    ) {
      const data = await tables();
      const role = await data.workspaceroles.get({ id: roleId });
      if (!role) {
        throw new UserInputError('no such user');
      }

      const roleResource = `/roles/${role.id}`;
      const user = await check(roleResource, context, 'READ');

      await removeUserFromRole({ role, userId: user.id });

      return true;
    },
  },

  Role: {
    async workspace(role: RoleRecord, _: any, context: GraphqlContext) {
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      await check(workspaceResource, context, 'READ');

      const data = await tables();
      return await data.workspaces.get({ id: role.workspace_id });
    },
    async users(role: RoleRecord, _: any, context: GraphqlContext) {
      const roleResource = `/roles/${role.id}`;
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      if (
        !(await isAuthorized(roleResource, context, 'READ')) &&
        !(await isAuthorized(workspaceResource, context, 'ADMIN'))
      ) {
        throw new ForbiddenError('Forbidden');
      }
      const data = await tables();
      const permissions = (
        await data.permissions.query({
          IndexName: 'byResource',
          KeyConditionExpression: 'resource_uri = :resource_uri',
          ExpressionAttributeValues: {
            ':resource_uri': roleResource,
          },
        })
      ).Items;

      const users = [];
      for (const permission of permissions) {
        const user = await data.users.get({ id: permission.user_id });
        if (user) {
          users.push(user);
        }
      }

      return users;
    },
  },
};

async function removeUserFromRole({
  role,
  userId,
}: {
  role: RoleRecord;
  userId: ID;
}) {
  const data = await tables();

  const permissions = (
    await data.permissions.query({
      IndexName: 'byUserAndRole',
      KeyConditionExpression: 'role_id = :role_id and user_id = :user_id',
      ExpressionAttributeValues: {
        ':role_id': role.id,
        ':user_id': userId,
      },
    })
  ).Items;

  if (permissions.length < 1) {
    throw new UserInputError('user not in role');
  }

  await checkIfCanRemoveUserFromRole({ role, userId });

  for (const permission of permissions) {
    await data.permissions.delete({ id: permission.id });
  }
}

async function checkIfCanRemoveUserFromRole({
  role,
  userId,
}: {
  role: RoleRecord;
  userId: ID;
}) {
  if (
    !(await isAuthorized(
      `/roles/${role.id}`,
      { user: { id: userId } },
      'ADMIN'
    ))
  ) {
    return;
  }

  // User has the ADMIN role. Let's see if, by removing them, we still have
  // another user that is also admin.

  const data = await tables();

  const roles = (
    await data.workspaceroles.query({
      IndexName: 'byWorkspaceId',
      KeyConditionExpression: 'workspace_id = :workspace_id',
      ExpressionAttributeValues: {
        ':workspace_id': role.workspace_id,
      },
    })
  ).Items;

  let hasAnotherAdmin = false;
  for (const role of roles) {
    const roleResource = `/roles/${role.id}`;
    const query = {
      IndexName: 'byResource',
      KeyConditionExpression: 'resource_uri = :resource_uri',
      ExpressionAttributeValues: {
        ':resource_uri': roleResource,
      },
    };

    for await (const permission of allPages<PermissionRecord>(
      data.permissions,
      query
    )) {
      if (
        permission &&
        permission.type === 'ADMIN' &&
        permission.user_id !== userId
      ) {
        hasAnotherAdmin = true;
        break;
      }
    }
  }

  if (!hasAnotherAdmin) {
    throw new ForbiddenError('Cannot remove sole admin');
  }
}
