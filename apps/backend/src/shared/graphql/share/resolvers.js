'use strict';

const { nanoid } = require('nanoid');
const { UserInputError } = require('apollo-server-lambda');
const tables = require('../../tables');
const { requireUser, check, isAuthorized } = require('../authorization');
const createResourcePermission = require('../../resource-permissions/create');
const queryAccessibleResources = require('../../resource-permissions/query-accessible-resources');
const by = require('../utils/by');

const resolvers = {
  Query: {
    async sharedWith(_, { resource }, context) {
      await check(resource, context);
    },
  },

  Mutation: {
    async shareWithRole(_, { resource, roleId, permissionTypes }, context) {
      const actorUser = await check(resource, context, 'ADMIN');
    },

    async shareWithUser(_, { resource, userId, permissionTypes }, context) {
      const actorUser = await check(resource, context, 'ADMIN');
    },

    async inviteToShareWithEmail(
      _,
      { resource, userId, permissionTypes },
      context
    ) {
      const actorUser = await check(resource, context, 'ADMIN');
    },

    async unShareWithRole(_, { resource, roleId }, context) {
      const actorUser = await check(resource, context, 'ADMIN');
    },

    async unShareWithUser(_, { resource, userId }, context) {
      const actorUser = await check(resource, context, 'ADMIN');
    },
  },
};

module.exports = resolvers;
