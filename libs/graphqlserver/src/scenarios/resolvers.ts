import { Resolvers } from '@decipad/graphqlserver-types';
import { ScenarioRecord } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';

const resolvers: Resolvers = {
  Query: {
    getScenariosByPadId: async (_, { padId }) => {
      const data = await tables();

      const query = {
        IndexName: 'byPadId',
        KeyConditionExpression: 'pad_id = :padId',
        ExpressionAttributeValues: {
          ':padId': padId,
        },
      };
      const res = await data.scenarios.query(query);

      return res.Items;
    },
  },
  Mutation: {
    createScenario: async (_, { padId }, context): Promise<ScenarioRecord> => {
      // TODO check that user has access to this pad
      const data = await tables();

      const scenario: ScenarioRecord = {
        id: nanoid(),
        pad_id: padId,
      };

      await data.scenarios.put(scenario);
      return scenario;
    },
  },
};

export default resolvers;
