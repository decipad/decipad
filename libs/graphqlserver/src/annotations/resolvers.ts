import { AnnotationRecord } from '@decipad/backendtypes';
import { encode, JWTEncodeParams } from 'next-auth/jwt';
import { jwt as jwtConf } from '@decipad/services/authentication';
import { Resolvers } from '@decipad/graphqlserver-types';
import { tokenize as tokenizeCookies } from 'simple-cookie';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { anonUsers } from '@decipad/services';
import assert from 'assert';
import { createScenario } from '../scenarios/resolvers';
import { isFlagEnabled } from '@decipad/feature-flags';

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
      if (!context.user && !isFlagEnabled('ENABLE_SCENARIOS')) {
        throw new Error('User not authenticated');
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
      let { user, anonUser } = context;

      let id: string;
      let isAnonUser = true;
      // We don't want to allow anonymous user comments until scenarios have been enabled
      if (!isFlagEnabled('ENABLE_SCENARIOS') && !user) {
        throw new Error('User not authenticated');
      }
      if (user) {
        id = user.id;
        isAnonUser = false;
      } else if (anonUser) {
        id = anonUser.id;
      } else {
        const tempAnonUser = await createAnonUser({ padId });
        if (!tempAnonUser) {
          throw new Error('Failed to create anon user');
        }
        const { secret, accessToken, ...rest } = tempAnonUser;
        anonUser = rest as any;
        id = tempAnonUser.id;
        // TODO set secret in context?
        // code from libs/graphqlserver/src/auth/resolvers.ts
        assert(tempAnonUser.secret, 'User does not have secret');
        // TODO check with Christian et al whether this is long enough
        const options = {
          maxAge: 1000 * 60 * 60 * 24 * 90, // 90 days
        };
        const token = await generateToken(tempAnonUser.secret, options);
        context.additionalHeaders.set(
          'Set-Cookie',
          tokenizeCookies([{ name: 'next-auth.session-token', value: token }])
        );
      }

      // Anon users can't add annotations to default scenario, so we have to create a new one for them if none is selected
      if (isAnonUser && !scenarioId) {
        const scenario = await createScenario(
          _,
          { padId },
          { ...context, anonUser }
        );
        scenarioId = scenario.id;
      }

      const annotation: AnnotationRecord = {
        id: nanoid(),
        pad_id: padId,
        content,
        block_id: blockId,
        user_id: id,
        scenario_id: scenarioId || undefined,
        dateCreated: new Date().getTime(),
      };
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
