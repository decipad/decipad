import { timestamp } from '@decipad/backend-utils';
import tables from '@decipad/tables';
import handle from '../../http/handle';
import { WorkspaceExecutedQueryRecord } from '../../types';

export async function resetQueryCount() {
  const data = await tables();

  const executedQueries = await (
    await data.workspacexecutedqueries.scan()
  ).Items;

  executedQueries.forEach((execQuery: WorkspaceExecutedQueryRecord) => {
    data.workspacexecutedqueries.put({
      ...execQuery,
      queryCount: 0,
      query_reset_date: timestamp(),
    });
  });
}

const resetQueryCountHandler = async () => {
  await resetQueryCount();
};

export const handler = handle(resetQueryCountHandler);
