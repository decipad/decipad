'use strict';

const { nanoid } = require('nanoid');
const { UserInputError } = require('apollo-server-lambda');
const tables = require('../../tables');
const { requireUser, check } = require('../authorization');
const createResourcePermission = require('../../resource-permissions/create');
// const queryAccessibleResources = require('../../resource-permissions/query-accessible-resources');
// const removeAllPermissionsFor = require('../../resource-permissions/remove-all-permissions-for');
const by = require('../utils/by');
const pubsub = require('../../pubsub');
const paginate = require('../utils/paginate');

const resolvers = {
  Query: {
    async pads(_, { page }, context) {
      const user = requireUser(context);
      const data = await tables();

      const query = {
        IndexName: 'byUserId',
        KeyConditionExpression:
          'user_id = :user_id and resource_type = :resource_type',
        ExpressionAttributeValues: {
          ':user_id': user.id,
          ':resource_type': 'pads',
        },
      };

      return await paginate(
        data.permissions,
        query,
        page,
        async (permission) => {
          return data.pads.get({ id: permission.resource_id });
        }
      );
    },
  },

  Mutation: {
    async createPad(_, { workspaceId, pad }, context) {
      const user = await check(`/workspaces/${workspaceId}`, context, 'WRITE');

      const newPad = {
        id: nanoid(),
        name: pad.name,
        workspace_id: workspaceId,
      };

      const data = await tables();
      await data.pads.put(newPad);

      await createResourcePermission({
        resourceType: 'pads',
        resourceId: newPad.id,
        userId: user.id,
        type: 'ADMIN',
        givenByUserId: user.id,
      });

      return newPad;
    },

    async updatePad(_, { id, pad }, context) {
      const resource = `/pads/${id}`;
      await check(resource, context, 'WRITE');

      const data = await tables();
      const previousPad = await data.pads.get({ id });
      if (!previousPad) {
        throw new UserInputError('No such pad');
      }

      const changedPad = { ...previousPad, ...pad };
      await data.pads.put(changedPad);
      await pubsub.notifyAllWithAccessTo(resource, 'padsChanged', {
        updated: [{ id, ...pad }],
      });

      return changedPad;
    },

    async removePad(_, { id }, context) {
      await check(`/pads/${id}`, context, 'ADMIN');

      // const data = await tables();
    },

    async sharePadWithRole(
      _,
      { padId, roleId, permissionType, canComment },
      context
    ) {
      const resource = `/pads/${padId}`;
      const actorUser = await check(resource, context, 'ADMIN');

      await createResourcePermission({
        roleId,
        givenByUserId: actorUser.id,
        resourceUri: resource,
        type: permissionType,
        canComment,
      });
    },

    async unsharePadWithRole(_, { padId, roleId }, context) {
      const resource = `/pads/${padId}`;
      const actorUser = await check(resource, context, 'ADMIN');

      const data = await tables();
      await data.permissions.delete({
        id: `/users/null/roles/${roleId}${resource}`,
      });
    },
  },

  Subscription: {
    padsChanged: {
      async subscribe(_, __, context) {
        const user = requireUser(context);
        return await pubsub.subscribe({
          subscriptionId: context.subscriptionId,
          connectionId: context.connectionId,
          user,
          type: 'workspacesChanged',
        });
      },
    },
  },

  Pad: {
    access: {
      roles: () => {
        console.log;
      },
      users: () => {
        console.log;
      },
    },
  },
};

module.exports = resolvers;
