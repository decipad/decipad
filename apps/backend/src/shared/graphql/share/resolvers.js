'use strict';

const tables = require('../../tables');
const { requireUser, check } = require('../authorization');
const createResourcePermission = require('../../resource-permissions/create');
const paginate = require('../utils/paginate');

const resolvers = {
  Query: {
    async resourceSharedWith(_, { resource }, context) {
      const user = await checkAdminAccessToResource(resource, context);
      const data = await tables();

      const permissions = (
        await data.permissions.query({
          IndexName: 'byResource',
          KeyConditionExpression: 'resource_uri = :resource_uri',
          ExpressionAttributeValues: {
            ':resource_uri': resourceUri(resource),
          },
        })
      ).Items;

      return {
        users: permissions
          .filter((p) => p.user_id !== user.id)
          .map((p) => ({
            user_id: p.user_id,
            permissionType: p.type,
            canComment: p.can_comment,
          })),
        roles: [],
        pendingInvitations: [],
      };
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
      const actorUser = await checkAdminAccessToResource(resource, context);

      await createResourcePermission({
        roleId,
        givenByUserId: actorUser.id,
        resourceType: resource.type,
        resourceId: resource.id,
        type: permissionType,
        canComment,
      });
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
      { resource, email, permissionType, canComment },
      context
    ) {
      await checkAdminAccessToResource(resource, context);

      const data = await tables();
      const emailKeyId = `email:${email}`;
      const emailKey = await data.userkeys.get({ id: emailKeyId });
      if (emailKey) {
        console.log('found email');
        return await resolvers.Mutation.shareWithUser(
          _,
          {
            resource,
            userId: emailKey.user_id,
            permissionType,
            canComment,
          },
          context
        );
      }
    },

    async unShareWithRole(_, { resource, roleId }, context) {
      await checkAdminAccessToResource(resource, context);
      const data = await tables();
      await data.permissions.delete({
        id: `/users/null/roles/${roleId}${resourceUri(resource)}`,
      });
    },

    async unShareWithUser(_, { resource, userId }, context) {
      await checkAdminAccessToResource(resource, context);
      const data = await tables();
      await data.permissions.delete({
        id: `/users/${userId}/roles/null${resourceUri(resource)}`,
      });
    },
  },

  SharedWithUser: {
    async user(sharedWithUser) {
      const data = await tables();
      return await data.users.get({ id: sharedWithUser.user_id });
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
