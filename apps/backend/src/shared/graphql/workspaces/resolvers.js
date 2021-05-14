'use strict';

const { nanoid } = require('nanoid');
const { UserInputError } = require('apollo-server-lambda');
const tables = require('../../tables');
const { requireUser, check, isAuthorized } = require('../authorization');
const by = require('../utils/by');

const resolvers = {
  Query: {
    async workspaces(_, __, context) {
      const user = requireUser(context);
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

  Workspace: {
    async roles(workspace, _, context) {
      const user = requireUser(context);
      const data = await tables();
      let roles;

      if (await isAuthorized(`/workspaces/${workspace.id}`, context, 'ADMIN')) {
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
        const permissions = (
          await data.permissions.query({
            IndexName: 'byUserId',
            KeyConditionExpression:
              'user_id = :user_id and resource_type = :resource_type',
            ExpressionAttributeValues: {
              ':user_id': user.id,
              ':resource_type': 'roles',
            },
          })
        ).Items;

        for (const permission of permissions) {
          const role = await data.workspaceroles.get({
            id: permission.resource_id,
          });
          if (role) {
            roles.push(role);
          }
        }
      }

      return roles.sort(by('name'));
    },
  },
};

module.exports = resolvers;
