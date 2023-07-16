import { resource } from '@decipad/backend-resources';
import { timestamp } from '@decipad/backend-utils';
import {
  GraphqlContext,
  WorkspaceExecutedQueryRecord,
} from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { isSameMonth, addMonths } from 'date-fns';

export const MAX_CREDITS_EXEC_COUNT = {
  free: 50,
  pro: 500,
};

const workspacesResource = resource('workspace');

export const getWorkspaceExecutedQuery = async (
  workspaceId: string,
  context: GraphqlContext
): Promise<WorkspaceExecutedQueryRecord | undefined> => {
  await workspacesResource.expectAuthorizedForGraphql({
    context,
    recordId: workspaceId,
    minimumPermissionType: 'READ',
  });

  const data = await tables();
  return data.workspacexecutedequeries.get({ id: workspaceId });
};

const findQueryByWorkspaceId = async (workspaceId: string) => {
  const data = await tables();

  const workspace = await data.workspacexecutedequeries.get({
    id: workspaceId,
  });

  if (!workspace) {
    throw new Error('Workspace not found');
  }

  return workspace;
};

export const incrementQueryCount = async (
  workspaceId: string
): Promise<number> => {
  const data = await tables();

  const workspace = await data.workspaces.get({ id: workspaceId });

  if (!workspace) {
    throw new Error('Workspace not found');
  }

  const executedQuery = await findQueryByWorkspaceId(workspaceId);
  const maxCreditsPerPlan = workspace.isPremium
    ? MAX_CREDITS_EXEC_COUNT.pro
    : MAX_CREDITS_EXEC_COUNT.free;

  if (!executedQuery) {
    data.workspacexecutedequeries.put({
      queryCount: 1,
      query_reset_date: timestamp(),
      quotaLimit: maxCreditsPerPlan,
      id: workspaceId,
    });

    return 1;
  }
  // eslint-disable-next-line camelcase
  const { queryCount, query_reset_date } = executedQuery;

  if (queryCount > maxCreditsPerPlan) {
    throw new Error(
      `Query execution limit of ${maxCreditsPerPlan}/month exceeded.`,
      {
        cause: 'LIMIT_EXCEEDED',
      }
    );
  } else {
    const currentDate = timestamp();
    // eslint-disable-next-line camelcase
    const isCurrentDateNextMonth = query_reset_date
      ? isSameMonth(currentDate, addMonths(query_reset_date, 1))
      : false;

    let newQueryResetDate;
    let newQueryCount;

    // eslint-disable-next-line camelcase
    if (isCurrentDateNextMonth) {
      newQueryCount = 1;
      newQueryResetDate = currentDate;
    } else {
      newQueryCount = (queryCount || 0) + 1;
    }

    data.workspacexecutedequeries.put({
      ...executedQuery,
      queryCount: newQueryCount,
      // eslint-disable-next-line camelcase
      query_reset_date: newQueryResetDate || query_reset_date,
    });

    return newQueryCount;
  }
};
