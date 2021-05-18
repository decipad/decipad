'use strict';

const { nanoid } = require('nanoid');
const { UserInputError } = require('apollo-server-lambda');
const tables = require('../../tables');
const { requireUser, check, isAuthorized } = require('../authorization');
const createResourcePermission = require('../../resource-permissions/create');
const queryAccessibleResources = require('../../resource-permissions/query-accessible-resources');
const by = require('../utils/by');
const uniqBy = require('lodash.uniqby');

const resolvers = {
  Query: {
    async resourceSharedWith(_, { resource }, context) {
      await checkAdminAccessToResource(resource, context);
    },
    async resourcesSharedWithMe(_, { page, resourceType }, context) {
      const user = requireUser(context);
      const { cursor, maxItems } = page;

      const data = await tables();

      const q = {
        IndexName: 'byUserId',
        KeyConditionExpression:
          'user_id = :user_id and resource_type = :resource_type',
        ExpressionAttributeValues: {
          ':user_id': user.id,
          ':resource_type': resourceType,
        },
        Limit: maxItems,
      };

      if (cursor) {
        q.ExclusiveStartKey = cursor;
      }

      const resourcePermissionsResp = await data.permissions.query(q);

      const itemMap = new Map();
      for (const resourcePermission of resourcePermissionsResp.Items) {
        const key = resourcePermission.resource_uri;
        let perm = itemMap.get(key);
        if (!perm) {
          itemMap.set(key, {
            gqlType: 'SharedResource',
            type: resourcePermission.resource_type,
            id: resourcePermission.resource_id,
            permissions: [resourcePermission.type],
          });
        } else {
          perm.permissions.push(resourcePermission.type);
        }
      }

      const items = itemMap.values();

      return {
        items,
        count: itemMap.size,
        hasNextPage: !!resourcePermissionsResp.LastEvaluatedKey,
        cursor: resourcePermissionsResp.LastEvaluatedKey,
      };
    },
  },

  Mutation: {
    async shareWithRole(_, { resource, roleId, permissionTypes }, context) {
      await checkAdminAccessToResource(resource, context);
    },

    async shareWithUser(_, { resource, userId, permissionTypes }, context) {
      const actorUser = await checkAdminAccessToResource(resource, context);

      await Promise.all(
        permissionTypes.map(async (permissionType) => {
          await createResourcePermission({
            userId,
            givenByUserId: actorUser.id,
            resourceType: resource.type,
            resourceId: resource.id,
            type: permissionType,
          });
        })
      );
    },

    async inviteToShareWithEmail(
      _,
      { resource, userId, permissionTypes },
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

module.exports = resolvers;
