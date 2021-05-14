'use strict';

const { nanoid } = require('nanoid');
const { UserInputError } = require('apollo-server-lambda');
const tables = require('../../tables');
const { requireUser, check } = require('../authorization');

const resolvers = {
  Query: {
    self(parent, args, context) {
      return context.user;
    },
  },

  Mutation: {
    async createWorkspace(_, { workspace }, context) {
      const user = requireUser(context);

      const newWorkspace = {
        id: nanoid(),
        name: workspace.name,
      };

      const data = await tables();
      await data.workspaces.put(newWorkspace);

      const newWorkspaceAdminRole = {
        id: nanoid(),
        name: 'Administrator',
        permission: 'ADMIN',
        workspace_id: newWorkspace.id,
      };

      await data.workspaceroles.put(newWorkspaceAdminRole);

      const roleResource = `/roles/${newWorkspaceAdminRole.id}`;
      const newRolePermission = {
        id: `/users/${user.id}${roleResource}`,
        resource_type: 'roles',
        resource_uri: roleResource,
        resource_id: newWorkspaceAdminRole.id,
        user_id: user.id,
        given_by_user_id: user.id,
        type: 'ADMIN',
      };

      await data.permissions.put(newRolePermission);

      const workspaceResource = `/workspaces/${newWorkspace.id}`;
      const newWorkspacePermission = {
        id: `/users/${user.id}${workspaceResource}`,
        resource_type: 'workspaces',
        resource_uri: workspaceResource,
        resource_id: newWorkspace.id,
        user_id: user.id,
        given_by_user_id: user.id,
        type: 'ADMIN',
      };

      await data.permissions.put(newWorkspacePermission);

      return newWorkspace;
    },

    async updateWorkspace(_, { id, workspace }, context) {
      await check(`/workspaces/${id}`, context, 'WRITE');

      const data = await tables();
      const previousWorkspace = await data.workspaces.get({ id });
      if (!previousWorkspace) {
        throw new UserInputError('No such workspace');
      }

      const newWorkspace = Object.assign(previousWorkspace, workspace);
      await data.workspaces.put(newWorkspace);

      return newWorkspace;
    },
  },
};

module.exports = resolvers;
