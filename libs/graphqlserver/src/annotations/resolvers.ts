import type { AnnotationRecord } from '@decipad/backendtypes';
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
      const res = await data.annotations.query(query);

      const usersIds = res.Items.map((item) => item.user_id);
      const users = await data.users.batchGet(usersIds);
      const anonUsers = await data.anonusers.batchGet(usersIds);

      const annotations = res.Items.map((annotation) => {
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

      // We don't want to allow anonymous user comments until scenarios have been enabled

      let id: string;
      if (user) {
        id = user.id;
      } else if (anonUser) {
        id = anonUser.id;
      } else {
        const anonUser = await createAnonUser({ padId });
        id = anonUser.id;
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

      const annotation: AnnotationRecord = {
        id: nanoid(),
        pad_id: padId,
        content,
        block_id: blockId,
        user_id: user.id,
        scenario_id: scenarioId,
        dateCreated: new Date().getTime(),
      };
      console.log('annotation', annotation);
      await data.annotations.put(annotation);
      return annotation;
    },
    deleteAnnotation: async (_, { id }, context): Promise<AnnotationRecord> => {
      // check whether user is allowed to delete an annotation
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
        throw new Error('User not allowed to delete annotation');
      }
      await data.annotations.delete({ id });
      return annotation;
    },
  },
};

export default resolvers;
