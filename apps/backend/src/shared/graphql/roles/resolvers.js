'use strict';

const { nanoid } = require('nanoid');
const { ForbiddenError } = require('apollo-server-lambda');
const tables = require('../../tables');
const { requireUser, check, isAuthorized } = require('../authorization');

const resolvers = {
  Query: {
    self(parent, args, context) {
      return context.user;
    },
  },

  Mutation: {
    async createRole(_, { role }, context) {
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      const user = await check(workspaceResource, context, 'ADMIN');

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
  },

  Role: {
    async workspace(role, _, context) {
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      const user = await check(workspaceResource, context, 'READ');

      const data = await tables();
      return await data.workspaces.get({ id: role.workspace_id });
    },
    async users(role, _, context) {
      const roleResource = `/roles/${role.workspace_id}`;
      const workspaceResource = `/workspaces/${role.workspace_id}`;
      if (
        !(await isAuthorized(roleResource, context, 'READ')) &&
        !(await isAuthorized(workspaceResource, context, 'ADMIN'))
      ) {
        throw new ForbiddenError('Forbidden');
      }
      const user = await check;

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
