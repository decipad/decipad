import { badData, badRequest, notFound } from '@hapi/boom';
import { getDataLakeConnection } from '../utils/getDataLakeConnection';
import { prepareForJSON, rowsToColumns } from '@decipad/backend-external-db';
import { getDataLake } from './getDataLake';
import { type EnrichedDataLakeDataConnection } from './getDataLake';
import { getSourceTransform } from '../transforms/sources/getSourceTransform';
import { once } from '@decipad/utils';
import { z } from 'zod';
import { getBigQueryProjectId } from '../utils/getBigQueryProjectId';
import { dataLakeId } from '../utils/dataLakeId';

const createQueryRequestBodyParser = once(() =>
  z.object({
    time: z.number(),
    query: z.string(),
  })
);

const MAX_COL_SIZE = 10000;

const prepareQuery = (
  workspaceId: string,
  connections: EnrichedDataLakeDataConnection[],
  time: Date,
  query: string
): string => {
  if (!connections.length) {
    return query;
  }
  const bigQueryDataSetId = `${getBigQueryProjectId()}.${dataLakeId(
    workspaceId
  )}`;
  const preamble = `WITH\n${connections.map((conn) => {
    const localTableNamePrefix = `${bigQueryDataSetId}.${conn.realm}_`;
    const sourceTransform = getSourceTransform(conn.source);
    return sourceTransform.targetTables
      .map((table) => {
        const localTableName = `${conn.realm}_${table.tableName}`;
        const globalTableName = `${localTableNamePrefix}${table.tableName}`;
        return `${localTableName} as (SELECT * FROM ${globalTableName} WHERE _valid_from <= CAST("${time.toISOString()}" as TIMESTAMP) AND _valid_to > CAST("${time.toISOString()}" as TIMESTAMP))`;
      })
      .join(',\n');
  })}`;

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
  const preparedQuery = prepareQuery(
    workspaceId,
    lake.connections,
    time,
    query
  );
  // eslint-disable-next-line no-console
  console.warn('preparedQuery', preparedQuery);
  try {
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
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    throw badRequest(`Failed to query workspace: ${(e as Error).message}`);
  }
};

const unwantedColumns = new Set(['_valid_from', '_valid_to']);

const stripUnwantedColumns = (data: Record<string, Array<unknown>>) => {
  return Object.fromEntries(
    Object.entries(data).filter(([key]) => !unwantedColumns.has(key))
  );
};

export const queryWorkspace = async (workspaceId: string, body: object) => {
  let parsedBody;
  try {
    parsedBody = createQueryRequestBodyParser().parse(body);
  } catch (e) {
    throw badRequest(`Invalid request body:${(e as Error).message}`);
  }
  return stripUnwantedColumns(
    await _queryWorkspace(
      workspaceId,
      new Date(parsedBody.time),
      parsedBody.query
    )
  );
};
