import { GraphqlContext, ID } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { timestamp } from '@decipad/backend-utils';
import { resource } from '@decipad/backend-resources';
import { ApolloServerErrorCode } from '@apollo/server/errors';
import { GraphQLError } from 'graphql';
import { isSameMonth, addMonths } from 'date-fns';
import { MAX_QUERY_EXEC_COUNT } from './helpers';

const notebooks = resource('notebook');

export const updatePadQueryCount = async (
  _: unknown,
  { id }: { id: ID },
  context: GraphqlContext
): Promise<number> => {
  await notebooks.expectAuthorizedForGraphql({
    context,
    recordId: id,
    minimumPermissionType: 'WRITE',
  });
  const data = await tables();

  const pad = await data.pads.get({ id });
  if (!pad) {
    throw new GraphQLError('Pad does not exist!', {
      extensions: {
        code: ApolloServerErrorCode.BAD_USER_INPUT,
      },
    });
  }

  // eslint-disable-next-line camelcase
  const { queryCount, queryResetDate, workspace_id } = pad;

  // eslint-disable-next-line camelcase
  const workspace = await data.workspaces.get({ id: workspace_id });
  const plan = workspace?.isPremium ? 'pro' : 'free';

  if (!workspace) {
    throw new GraphQLError('Workspace does not exist!', {
      extensions: {
        code: ApolloServerErrorCode.BAD_USER_INPUT,
      },
    });
  }

  const queryLimitPerPlan = MAX_QUERY_EXEC_COUNT[plan];
  if (queryCount && queryCount > queryLimitPerPlan) {
    throw new GraphQLError(
      `Query execution limit of ${queryLimitPerPlan}/month exceeded.`,
      {
        extensions: {
          code: 'LIMIT_EXCEEDED',
        },
      }
    );
  }

  const currentDate = timestamp();
  const isCurrentDateNextMonth = queryResetDate
    ? isSameMonth(currentDate, addMonths(queryResetDate, 1))
    : false;

  let newQueryResetDate;
  let newQueryCount;

  if (!queryResetDate || isCurrentDateNextMonth) {
    newQueryCount = 1;
    newQueryResetDate = currentDate;
  } else {
    newQueryCount = (queryCount || 0) + 1;
  }

  data.pads.put({
    ...pad,
    queryCount: newQueryCount,
    queryResetDate: newQueryResetDate || queryResetDate,
  });

  return newQueryCount;
};
