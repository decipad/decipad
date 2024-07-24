import { resource } from '@decipad/backend-resources';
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
      { padId, aliasId, content, type, blockId },
      context
    ) => {
      const data = await tables();
      const { user } = context;

      // We don't want to allow anonymous user comments until scenarios have been enabled
      if (!user) {
        throw new Error('User not authenticated');
      }

      const annotation: AnnotationRecord = {
        id: nanoid(),
        type,
        pad_id: padId,
        alias_id: aliasId,
        content,
        block_id: blockId,
        user_id: user.id,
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
  },
};

export default resolvers;
