import type { AnnotationRecord } from '@decipad/backendtypes';
import { resource } from '@decipad/backend-resources';
import type { Resolvers } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { encode, JWTEncodeParams } from 'next-auth/jwt';
import { jwt as jwtConf } from '@decipad/services/authentication';
import { tokenize as tokenizeCookies } from 'simple-cookie';
import { anonUsers } from '@decipad/services';
import assert from 'assert';

const { create: createAnonUser } = anonUsers;

// TODO move to somewhere else, copied over from libs/graphqlserver/src/auth/resolvers.ts
async function generateToken(
  userSecret: string,
  options: Partial<JWTEncodeParams>
) {
  return encode({
    ...jwtConf,
    token: { accessToken: userSecret },
    ...options,
  });
}

const notebooks = resource('notebook');

const resolvers: Resolvers = {
  Query: {
    getAnnotationsByPadId: async (_, { padId, scenarios }, context) => {
      // TODO make sure user has access to pad before returning annotations
      if (!context.user && !scenarios) {
        return [];
      }
      const data = await tables();

      const { permissionType } = await notebooks.expectAuthorizedForGraphql({
        context,
        minimumPermissionType: 'READ',
        recordId: padId,
      });

      let query = {
        IndexName: 'byPadId',
        KeyConditionExpression: 'pad_id = :padId',
        ExpressionAttributeValues: {
          ':padId': padId,
        },
      };

      const res = await data.annotations.query(query);

      // filter out annotations that are not part of scenarios if scenarios are provided
      const filteredItems =
        scenarios && permissionType === 'READ'
          ? res.Items.filter((item) => {
              return item.scenario_id && scenarios.includes(item.scenario_id);
            })
          : res.Items;

      const usersIds = filteredItems.map((item) => item.user_id);
      const users = await data.users.batchGet(usersIds);
      const anonUsers = await data.anonusers.batchGet(usersIds);

      const annotations = filteredItems.map((annotation) => {
        const user =
          users.find(({ id }) => id === annotation.user_id) ||
          anonUsers.find(({ id }) => id === annotation.user_id);

        return user
          ? {
              ...annotation,
              user: {
                id: user.id,
                username: user.name,
                avatar: user.image || undefined,
              },
            }
          : annotation;
      });

      return annotations;
    },
  },
  Mutation: {
    createAnnotation: async (
      _,
      { padId, content, blockId, scenarioId },
      context
    ): Promise<AnnotationRecord> => {
      const data = await tables();
      const { user, anonUser } = context;

      let userId: string;
      if (user) {
        userId = user.id;
      } else if (anonUser) {
        userId = anonUser.id;
      } else {
        const anonUser = await createAnonUser({ padId });
        userId = anonUser.id;
        // TODO set secret in context?
        // code from libs/graphqlserver/src/auth/resolvers.ts
        assert(anonUser.secret, 'User does not have secret');
        // TODO check with Christian et al whether this is long enough
        const options = {
          maxAge: 1000 * 60 * 60 * 24 * 90, // 90 days
        };

        const token = await generateToken(anonUser.secret, options);

        context.additionalHeaders.set(
          'Set-Cookie',
          tokenizeCookies([{ name: 'next-auth.session-token', value: token }])
        );
      }

      const annotation: AnnotationRecord = {
        id: nanoid(),
        pad_id: padId,
        content,
        block_id: blockId,
        user_id: userId,
        scenario_id: scenarioId,
        dateCreated: new Date().getTime(),
      };
      console.log('annotation', annotation);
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
