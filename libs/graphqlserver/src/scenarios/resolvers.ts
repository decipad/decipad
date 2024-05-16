import { notAcceptable, notFound, unauthorized } from '@hapi/boom';
import type { ScenarioRecord } from '@decipad/backendtypes';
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
    getScenariosByPadId: async (
      _,
      { padId, scenarios: scenarioIds },
      context
    ): Promise<ScenarioRecord[]> => {
      const data = await tables();

      const { user, anonUser } = context;

      // reject if anon user is trying to get all scenarios
      if (!user && !scenarioIds) {
        throw unauthorized('Anonymous users cannot get all scenarios');
      }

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

      let query = {
        IndexName: 'byPadId',
        KeyConditionExpression: 'pad_id = :padId',
        ExpressionAttributeValues: {
          ':padId': padId,
        },
      };

      const scenarios = (await data.scenarios.query(query)).Items;
      const filteredScenarios = scenarioIds
        ? scenarios.filter(({ id }) => scenarioIds.includes(id))
        : scenarios;

      return filteredScenarios;
    },
  },
  Mutation: {
    createScenario: async (
      _,
      { name, padId },
      context
    ): Promise<ScenarioRecord> => {
      console.log('calling createScenario');
      const data = await tables();
      console.log('got the tables');
      const { user, anonUser } = context;

      const pad = data.pads.get({ id: padId });
      console.log('pad', pad);
      if (!pad) {
        throw notFound('Pad not found.');
      }

      // check that scenario name isn't empty string or whitespace
      if (!name || !name.trim()) {
        throw notAcceptable('Scenario name cannot be empty.');
      }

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
      console.log('userId', userId);

      const scenario: ScenarioRecord = {
        id: nanoid(),
        name,
        pad_id: padId,
        user_id: userId,
      };
      console.log('scenario', scenario);
      await data.scenarios.put(scenario);
      console.log('returning');
      // const scenario: ScenarioRecord = {
      //   id: nanoid(),
      //   name,
      //   pad_id: padId,
      //   user_id: 'user_id',
      // };

      return scenario;
    },
  },
};

export default resolvers;
