import { badData, badRequest, notFound } from '@hapi/boom';
import { getDataLakeConnection } from '../utils/getDataLakeConnection';
import { prepareForJSON, rowsToColumns } from '@decipad/backend-external-db';
import { getDataLake } from './getDataLake';
import { type EnrichedDataLakeDataConnection } from './getDataLake';
import { getSourceTransform } from '../transforms/sources/getSourceTransform';
import { once } from '@decipad/utils';
import { z } from 'zod';

const createQueryRequestBodyParser = once(() =>
  z.object({
    time: z.string().datetime(),
    query: z.string(),
  })
);

const MAX_COL_SIZE = 10000;

const prepareQuery = (
  connections: EnrichedDataLakeDataConnection[],
  time: Date,
  query: string
): string => {
  const preamble = `WITH\n`;
  connections.map((conn) => {
    const localTableNamePrefix = `${conn.realm}_`;
    const sourceTransform = getSourceTransform(conn.source);
    return sourceTransform.targetTables
      .map((table) => {
        const localTableName = `${localTableNamePrefix}${table.tableName}`;
        return `${localTableName} as (SELECT * FROM ${localTableName} WHERE _valid_from <= CAST("${time.toISOString()}" as TIMESTAMP) AND _valid_to > CAST("${time.toISOString()}" as TIMESTAMP))`;
      })
      .join(',\n');
  });

  return `${preamble}\n${query}`;
};

const _queryWorkspace = async (
  workspaceId: string,
  time: Date,
  query: string
) => {
  const lake = await getDataLake(workspaceId);
  if (!lake) {
    throw notFound('Data lake not found');
  }
  const client = await getDataLakeConnection(workspaceId);
  const preparedQuery = prepareQuery(lake.connections, time, query);
  // eslint-disable-next-line no-console
  console.warn('preparedQuery', preparedQuery);
  const [rows] = await client.query(preparedQuery);
  if (!rows) {
    throw notFound('No rows found');
  }
  if (rows.length > MAX_COL_SIZE) {
    throw badData(
      `Result has too much data. Please use a WHERE or a LIMIT clause to filter the result.`
    );
  }
  return prepareForJSON(rowsToColumns(rows));
};

export const queryWorkspace = (workspaceId: string, body: object) => {
  let parsedBody;
  try {
    parsedBody = createQueryRequestBodyParser().parse(body);
  } catch (e) {
    throw badRequest(`Invalid request body:${(e as Error).message}`);
  }
  return _queryWorkspace(
    workspaceId,
    new Date(parsedBody.time),
    parsedBody.query
  );
};
