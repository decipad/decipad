'use strict';

const arc = require('@architect/functions');
const { nanoid } = require('nanoid');
const { ForbiddenError, UserInputError } = require('apollo-server-lambda');
const tables = require('../../tables');
const { check, isAuthorized } = require('../authorization');

const resolvers = {
  Mutation: {
    async createRole(_, { role }, context) {
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      await check(workspaceResource, context, 'ADMIN');

      const newRole = {
        id: nanoid(),
        name: role.name,
        permission: role.permission,
        workspace_id: role.workspace_id,
      };

      const data = await tables();
      await data.workspaceroles.put(newRole);
      return newRole;
    },

    async inviteUserToRole(_, { roleId, userId, permission }, context) {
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
        resource_type: 'roles',
        resource_id: roleId,
        user_id: userId,
        invited_by_user_id: user.id,
        permission,
        expires_at:
          Math.round(Date.now() / 1000) +
          Number(process.env.DECI_INVITE_EXPIRATION_SECONDS || 86400),
      };

      await data.invites.put(newInviteForRole);

      const newInviteForWorkspace = {
        id: nanoid(),
        resource_type: 'workspaces',
        resource_id: workspace.id,
        user_id: userId,
        invited_by_user_id: user.id,
        permission,
        expires_at:
          Math.round(Date.now() / 1000) +
          Number(process.env.DECI_INVITE_EXPIRATION_SECONDS || 86400),
      };

      await data.invites.put(newInviteForWorkspace);

      const invites = [newInviteForRole, newInviteForWorkspace];
      const inviteIdsForURL = invites.map((i) => i.id).join(',');
      const inviteAcceptLink = `${process.env.DECI_APP_URL_BASE}/api/invites/${inviteIdsForURL}/accept`;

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
  },

  Role: {
    async workspace(role, _, context) {
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      await check(workspaceResource, context, 'READ');

      const data = await tables();
      return await data.workspaces.get({ id: role.workspace_id });
    },
    async users(role, _, context) {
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

module.exports = resolvers;
