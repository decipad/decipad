import { resource } from '@decipad/backend-resources';
import { timestamp } from '@decipad/backend-utils';
import type { AnnotationRecord } from '@decipad/backendtypes';
import type { Resolvers } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';

const notebooks = resource('notebook');

const resolvers: Resolvers = {
  Query: {
    getAnnotationsByPadId: async (_, { padId }, context) => {
      if (!context.user) {
        return [];
      }
      const data = await tables();

      const query = {
        IndexName: 'byPadId',
        KeyConditionExpression: 'pad_id = :padId',
        ExpressionAttributeValues: {
          ':padId': padId,
        },
      };
      const annotations = await data.annotations.query(query);

      return annotations.Items;
    },
  },
  Mutation: {
    createAnnotation: async (
      _,
      { padId, aliasId, content, type, meta, blockId },
      context
    ) => {
      const data = await tables();
      const { user } = context;

      const annotation: AnnotationRecord = {
        id: nanoid(),
        type,
        pad_id: padId,
        alias_id: aliasId,
        content,
        block_id: blockId,
        meta: meta ?? '',
        user_id: user?.id ?? null,
        dateCreated: new Date().getTime(),
      };
      await data.annotations.put(annotation);
      return annotation;
    },
    deleteAnnotation: async (_, { id }, context) => {
      const { user } = context;
      if (!user) {
        throw new Error('User not authenticated');
      }
      const data = await tables();
      const annotation = await data.annotations.get({ id });

      if (!annotation) {
        throw new Error('Annotation not found');
      }

      if (annotation.user_id !== user.id) {
        const padId = annotation.pad_id;

        // only allow admins to delete annotations from other users
        await notebooks.expectAuthorizedForGraphql({
          context,
          recordId: padId,
          minimumPermissionType: 'ADMIN',
        });
      }

      await data.annotations.delete({ id });

      return annotation;
    },
  },
  Annotation: {
    user: async (annotation) => {
      const data = await tables();
      const user = await data.users.get({ id: annotation.user_id });
      if (!user) {
        return null;
      }
      return {
        id: user.id,
        username: user.name,
        avatar: user.image || undefined,
      };
    },
    alias: async (annotation) => {
      const data = await tables();
      const alias = await data.aliases.get({ id: annotation.alias_id });
      if (!alias) {
        return null;
      }
      return {
        id: alias.id,
        alias: alias.alias,
      };
    },
  },
};

export default resolvers;
