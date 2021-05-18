'use strict';

const tables = require('../../tables');
const { requireUser, check } = require('../authorization');
const createResourcePermission = require('../../resource-permissions/create');
const paginate = require('../utils/paginate');

const resolvers = {
  Query: {
    async resourceSharedWith(_, { resource }, context) {
      await checkAdminAccessToResource(resource, context);
    },
    async resourcesSharedWithMe(_, { page, resourceType }, context) {
      const user = requireUser(context);
      const data = await tables();

      const q = {
        IndexName: 'byUserId',
        KeyConditionExpression:
          'user_id = :user_id and resource_type = :resource_type',
        ExpressionAttributeValues: {
          ':user_id': user.id,
          ':resource_type': resourceType,
        },
      };

      return await paginate(
        data.permissions,
        q,
        page,
        resourcePermissionToSharedResource
      );
    },
  },

  Mutation: {
    async shareWithRole(
      _,
      { resource, roleId, permissionType, canComment },
      context
    ) {
      await checkAdminAccessToResource(resource, context);
    },

    async shareWithUser(
      _,
      { resource, userId, permissionType, canComment },
      context
    ) {
      const actorUser = await checkAdminAccessToResource(resource, context);

      await createResourcePermission({
        userId,
        givenByUserId: actorUser.id,
        resourceType: resource.type,
        resourceId: resource.id,
        type: permissionType,
        canComment,
      });
    },

    async inviteToShareWithEmail(
      _,
      { resource, userId, permissionType, canComment },
      context
    ) {
      const uri = resourceUri(resource);
      await checkAdminAccessToResource(resource, context);
    },

    async unShareWithRole(_, { resource, roleId }, context) {
      await checkAdminAccessToResource(resource, context);
    },

    async unShareWithUser(_, { resource, userId }, context) {
      await checkAdminAccessToResource(resource, context);
    },
  },
};

async function checkAdminAccessToResource(resource, context) {
  return await check(resourceUri(resource), context, 'ADMIN');
}

function resourceUri(resource) {
  return `/${encodeURIComponent(resource.type)}/${encodeURIComponent(
    resource.id
  )}`;
}

function resourcePermissionToSharedResource(resourcePermission) {
  return {
    gqlType: 'SharedResource',
    type: resourcePermission.resource_type,
    id: resourcePermission.resource_id,
    permission: resourcePermission.type,
    canComment: resourcePermission.can_comment,
  };
}

module.exports = resolvers;
