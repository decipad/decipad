'use strict';

const { nanoid } = require('nanoid');
const tables = require('../../tables');
const { requireUser, check } = require('../authorization');

const resolvers = {
  Query: {
    self(parent, args, context) {
      return context.user;
    },
  },

  Mutation: {
    async createRole(_, { role }, context) {
      const resource = `/workspaces/${role.workspace_id}`;
      const user = await check(resource, context, 'WRITE');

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
    workspace (role, _, context) {

    },
    users (role, _, context) {

    }
  }
};

module.exports = resolvers;
