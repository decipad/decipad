import { badRequest, unauthorized, internal, notFound } from '@hapi/boom';
import type { SuggestionRecord, DynamoDbQuery } from '@decipad/backendtypes';
import type { Resolvers } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { encode, JWTEncodeParams } from 'next-auth/jwt';
import { jwt as jwtConf } from '@decipad/services/authentication';
import { tokenize as tokenizeCookies } from 'simple-cookie';
import { anonUsers } from '@decipad/services';
import { resource } from '@decipad/backend-resources';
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
    getSuggestionsByScenarioId: async (_, { scenarioId }, context) => {
      const data = await tables();

      const scenario = await data.scenarios.get({ scenarioId });
      if (!scenario) {
        // TODO should throw or something
        throw notFound('Scenario not found');
      }
      const padId = scenario.pad_id;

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

      // const { permissionType } = await notebooks.expectAuthorizedForGraphql({
      //   context,
      //   minimumPermissionType: 'READ',
      //   recordId: padId,
      // });

      let query = {
        IndexName: 'byScenarioId',
        KeyConditionExpression: 'scenario_id = :scenarioId',
        ExpressionAttributeValues: {
          ':scenarioId': scenarioId,
        },
      };

      const res = await data.suggestions.query(query);

      return res.Items;
    },
  },
  Mutation: {
    createSuggestion: async (
      _,
      { value, blockId, scenarioId },
      context
    ): Promise<SuggestionRecord> => {
      const data = await tables();
      const { user, anonUser } = context;

      const scenario = await data.scenarios.get({ scenarioId });
      if (!scenario) {
        throw notFound('Scenario not found');
      }
      const padId = scenario.pad_id;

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

      const suggestion: SuggestionRecord = {
        id: nanoid(),
        value,
        block_id: blockId,
        user_id: userId,
        scenario_id: scenarioId,
        date_created: new Date().getTime(),
      };
      await data.suggestions.put(suggestion);
      return suggestion;
    },
  },
};

export default resolvers;
