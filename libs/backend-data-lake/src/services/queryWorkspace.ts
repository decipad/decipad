import { badData, badRequest, notFound } from '@hapi/boom';
import { getDataLakeConnection } from '../utils/getDataLakeConnection';
import { prepareForJSON, rowsToColumns } from '@decipad/backend-external-db';
import { getDataLake, getEnrichedDataLake } from './getDataLake';
import { getSourceTransform } from '../transforms/sources/getSourceTransform';
import { once } from '@decipad/utils';
import { z } from 'zod';
import { getBigQueryProjectId } from '../utils/getBigQueryProjectId';
import { dataLakeId } from '../utils/dataLakeId';
import { DataLakeDataConnection } from '@decipad/backendtypes';
import { fakeFullDatalakeRecord } from '../routes/fakeFullDatalakeRecord';

const createQueryRequestBodyParser = once(() =>
  z.object({
    time: z.number(),
    query: z.string(),
  }),
);

const MAX_COL_SIZE = 10000;

const SUPERHACKY_WORKSPACE_IDS_THAT_WE_WANT_TO_BYPASS_CONNECTION_CHECK = [
  'V7zCrGsY3QbIyzW8n3fbk', // demo agency
  'AMOt-XBI4i-BVOzf8S7Gh', // local
  'ZjjAEjDsfGlX6FtNSt5W2', // demo law
];

const DEMO_CONNECTIONS: DataLakeDataConnection[] = [
  {
    realm: 'timetracking',
    source: 'harvest',
    connectionId: 'harvest',
    state: 'ready',
    syncState: 'synced',
  },
  {
    realm: 'accounting',
    source: 'xero',
    connectionId: 'xero',
    state: 'ready',
    syncState: 'synced',
  },
  {
    realm: 'crm',
    source: 'hubspot',
    connectionId: 'hubspot',
    state: 'ready',
    syncState: 'synced',
  },
];

const getBigQueryDataSetId = (workspaceId: string) =>
  `${getBigQueryProjectId()}.${dataLakeId(workspaceId)}`;

const getWorkspaceTablesQuery = (workspaceId: string) => {
  return `SELECT table_id FROM __TABLES__;`;
};

type PreparedQueryFn = (
  workspaceId: string,
  connections: DataLakeDataConnection[],
  time: Date,
  query: string,
) => string;

const identityPreparedQuery: PreparedQueryFn = (_, __, ___, query) => query;

const prepareQuery: PreparedQueryFn = (
  workspaceId,
  connections,
  time,
  query,
) => {
  /*
    When you create a datalake query block you define a point in time (not sure if you noticed it).
    The way that we import the raw data (for every provider), is incremental.
    Instead of overwriting old data with new data, we instead create a new record with the changes.
    Airbyte keeps a record of when the thing was created, which means that we now have a point in time which we can use to create a preamble to every query: https://github.com/decipad/decipad/blob/3198b44eefef723c63d1fac10113c0dc7346c92e/libs/backend-data-lake/src/services/queryWorkspace.ts#L33
    This preamble allows you to
    a) use a local table name like "timetracking_users" instead of the full table name
    b) only uses a specific version of each record in that point in time
  */
  let _connections = connections;
  if (
    !connections.length &&
    !SUPERHACKY_WORKSPACE_IDS_THAT_WE_WANT_TO_BYPASS_CONNECTION_CHECK.includes(
      workspaceId,
    )
  ) {
    return query;
  }

  if (
    SUPERHACKY_WORKSPACE_IDS_THAT_WE_WANT_TO_BYPASS_CONNECTION_CHECK.includes(
      workspaceId,
    )
  ) {
    _connections = DEMO_CONNECTIONS;
  }

  const preamble = `WITH\n${_connections.map((conn) => {
    const localTableNamePrefix = `${getBigQueryDataSetId(workspaceId)}.${
      conn.realm
    }_`;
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
  query: string,
  prepareQueryFn: PreparedQueryFn,
) => {
  const overrideWorkspaceId = process.env.DATALAKE_OVERRIDE_DECI_WORKSPACE_ID;
  const lake = overrideWorkspaceId
    ? await getEnrichedDataLake(
        overrideWorkspaceId,
        fakeFullDatalakeRecord(overrideWorkspaceId),
      )
    : await getDataLake(workspaceId, {
        enrichConnections: false,
      });
  if (!lake) {
    throw notFound('Data lake not found');
  }
  const client = await getDataLakeConnection(workspaceId);
  const preparedQuery = prepareQueryFn(
    workspaceId,
    lake.connections,
    time,
    query,
  );
  // eslint-disable-next-line no-console
  console.warn('preparedQuery', preparedQuery);
  try {
    const [rows, , metadata] = await client
      .createQueryJob({
        query: preparedQuery,
        location: 'EU',
        defaultDataset: {
          projectId: 'datalakedevproject',
          datasetId: `workspaces_${(overrideWorkspaceId ?? workspaceId).replaceAll('-', '_')}`,
        },
      })
      .then(([j]) => j.getQueryResults());

    if (!rows) {
      throw notFound('No rows found');
    }
    if (rows.length > MAX_COL_SIZE) {
      throw badData(
        `Result has too much data. Please use a WHERE or a LIMIT clause to filter the result.`,
      );
    }
    const fields: Array<{ name?: string; type?: string }> =
      metadata?.schema?.fields ?? [];
    return prepareForJSON(
      rowsToColumns({ rows, fields }),
      Object.fromEntries(
        fields.map((field) => [field.name ?? '', field.type ?? '']),
      ),
    );
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    throw badRequest(`Failed to query workspace: ${(e as Error).message}`, {
      preparedQuery,
    });
  }
};

const unwantedColumns = new Set(['_valid_from', '_valid_to']);

const stripUnwantedColumns = (data: Record<string, Array<unknown>>) => {
  return Object.fromEntries(
    Object.entries(data).filter(([key]) => !unwantedColumns.has(key)),
  );
};

export const queryWorkspace = async (workspaceId: string, body: object) => {
  let parsedBody;
  try {
    parsedBody = createQueryRequestBodyParser().parse(body);
  } catch (e) {
    throw badRequest(`Invalid request body:${(e as Error).message}`);
  }

  // TODO: instead of identityPreparedQuery.
  // I have to get the available tables from the workspace,
  // and have them available through a `WITH` statement,
  // So AI doesn't get confused :))))
  return stripUnwantedColumns(
    await _queryWorkspace(
      workspaceId,
      new Date(parsedBody.time),
      parsedBody.query,
      identityPreparedQuery,
    ),
  );
};

export const queryWorkspaceTables = async (workspaceId: string) => {
  const overrideWorkspaceId = process.env.DATALAKE_OVERRIDE_DECI_WORKSPACE_ID;

  return _queryWorkspace(
    workspaceId,
    new Date(),
    getWorkspaceTablesQuery(overrideWorkspaceId ?? workspaceId),
    identityPreparedQuery,
  );
};
