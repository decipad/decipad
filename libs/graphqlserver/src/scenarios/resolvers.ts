import { GraphqlContext, Resolvers } from '@decipad/graphqlserver-types';
import { ScenarioRecord } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';

export const createScenario = async (
  _: {},
  { padId }: { padId: string },
  context: GraphqlContext
): Promise<ScenarioRecord> => {
  const data = await tables();
  // TODO check that user has access to this pad, and that it exists
  const username = context.user?.name || context.anonUser?.name;
  let scenarioName = `${username}'s scenario`;
  let count = 1;
  while (
    await data.scenarios
      .query({
        IndexName: 'byPadIdAndName',
        KeyConditionExpression:
          'pad_id = :padId AND #scenario_name = :scenario_name',
        ExpressionAttributeNames: { '#scenario_name': 'scenario_name' },
        ExpressionAttributeValues: {
          ':padId': padId,
          ':scenario_name': scenarioName,
        },
      })
      .then((res) => res.Items.length > 0)
  ) {
    count += 1;
    scenarioName = `${username}'s scenario ${count}`;
  }

  const scenario: ScenarioRecord = {
    id: nanoid(),
    pad_id: padId,
    scenario_name: scenarioName,
  };

  await data.scenarios.put(scenario);
  return scenario;
};

const resolvers: Resolvers = {
  Query: {
    getScenariosByPadId: async (_, { padId }) => {
      console.log('padId', padId);
      const data = await tables();

      const query = {
        IndexName: 'byPadId',
        KeyConditionExpression: 'pad_id = :padId',
        ExpressionAttributeValues: {
          ':padId': padId,
        },
      };
      const res = await data.scenarios.query(query);

      console.log('scenarios', res.Items);

      return res.Items;
    },
  },
  Mutation: {
    createScenario,
  },
};

export default resolvers;
