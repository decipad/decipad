import assert from 'assert';
import arc from '@architect/functions';
import tables from '../../tables';
import { requireUser, check } from '../authorization';
import createResourcePermission from '../../resource-permissions/create';
import removeAllPermissionsFor from '../../resource-permissions/remove-all-permissions-for';
import paginate from '../utils/paginate';
import allPages from '../tables/all-pages';

const resolvers = {
  Query: {
    async tags(_: any, __: any, context: GraphqlContext) {
      const user = await requireUser(context);

      const data = await tables();
      const query = {
        IndexName: 'byUser',
        KeyConditionExpression:
          'user_id = :user_id',
        ExpressionAttributeValues: {
          ':user_id': user.id,
        },
      };
      const tags = [];
      for await (const tag of allPages(data.usertags, query)) {
        tags.push(tag);
      }

      return tags.sort();
    }

    async padsByTag(_: any, { workspaceId, tag, page }: { workspaceId: ID, tag: string, page: PageInput }, context: GraphqlContext) {
      const user = await requireUser(context);

      return await paginate<PermissionRecord, PadRecord>(
        data.permissions,
        query,
        page,
        async (permission: PermissionRecord) => {
          return data.pads.get({ id: permission.resource_id });
        }
      );
    }
  },

  Mutation: {
    async addTagToPad(_: any, { padId, tag }: { padId: ID, tag: string}, context: GraphqlContext) {
      const resource = `/pads/${padId}`;
      await check(resource, context, 'WRITE');

      const data = await tables();
      const newTag = {
        id: `${resource}/${tag}`,
        tag,
        resource_uri: resource,
      };
      await data.tags.put(newTag);
    },

    async removeTagFromPad(_: any, { padId, tag }: { padId: ID, tag: string}, context: GraphqlContext) {
      const resource = `/pads/${padId}`;
      await check(resource, context, 'WRITE');

      const data = await tables();
      const tagId = `${resource}/${tag}`;
      await data.tags.delete({ id: tagId });
    }
  },

  Pad: {
    async tags(pad: Pad): Promise<string[]> {
      const resource = `/pads/${pad.id}`;
      const data = await tables();

      const query = {
        IndexName: 'byResource',
        KeyConditionExpression:
          'resource_uri = :resource_uri',
        ExpressionAttributeValues: {
          ':resource_uri': resource,
        },
      };
      const tags = []
      for await (const tag of allPages(data.tags, query)) {
        tags.push(tag.tag);
      }
      return tags.sort();
    },
  },
};

export default resolvers;
