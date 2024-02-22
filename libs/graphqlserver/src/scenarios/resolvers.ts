import { GraphqlContext, Resolvers } from '@decipad/graphqlserver-types';
import { ScenarioRecord } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { isAuthorized } from '../authorization';
import { isFlagEnabled } from '@decipad/feature-flags';

export const createScenario = async (
  _: {},
  { padId }: { padId: string },
  context: GraphqlContext
): Promise<ScenarioRecord> => {
  if (!isFlagEnabled('ENABLE_SCENARIOS')) {
    throw new Error('Scenarios are not enabled');
  }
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

  // Should always exist
  const userId = context.user?.id || context.anonUser?.id;
  if (!userId) {
    throw new Error('User not found');
  }
  const scenario: ScenarioRecord = {
    id: nanoid(),
    pad_id: padId,
    user_id: userId,
    scenario_name: scenarioName,
  };

  await data.scenarios.put(scenario);
  return scenario;
};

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
    createScenario,
    deleteScenario: async (_, { id }, context) => {
      // Check that user owns document and has permission to delete
      const userId = context.user?.id || context.anonUser?.id;
      const data = await tables();
      const scenarioRecord = await data.scenarios.get({ id });
      if (!scenarioRecord) {
        throw new Error('Scenario does not exist.');
      }
      // User owns scenario
      if (
        userId === scenarioRecord.user_id ||
        (await isAuthorized(scenarioRecord.pad_id, context, 'WRITE')) ===
          'WRITE'
      ) {
        // TODO delete related anotations
        await data.scenarios.delete({ id });
        const query = {
          IndexName: 'byScenarioId',
          KeyConditionExpression: 'scenario_id = :scenarioId',
          ExpressionAttributeValues: {
            ':scenarioId': scenarioRecord.id,
          },
        };
        const annotations = await data.annotations.query(query);
        for (const annotation of annotations.Items) {
          await data.annotations.delete({ id: annotation.id });
        }
        return scenarioRecord;
      }

      // User has write access to pad

      throw new Error('User does not have permission to delete scenario.');
    },
    updateScenario: async (_, { id, scenario_name }, context) => {
      const data = await tables();
      const scenarioRecord = await data.scenarios.get({ id });
      if (!scenarioRecord) {
        throw new Error('Scenario does not exist.');
      }
      const userId = context.user?.id || context.anonUser?.id;

      if (
        userId === scenarioRecord.user_id ||
        (await isAuthorized(scenarioRecord.pad_id, context, 'WRITE')) ===
          'WRITE'
      ) {
        scenarioRecord.scenario_name = scenario_name;
        await data.scenarios.put(scenarioRecord);
        return scenarioRecord;
      }

      throw new Error('User does not have permission to update scenario.');
    },
  },
};

export default resolvers;
