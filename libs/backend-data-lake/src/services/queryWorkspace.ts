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
  })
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

const getWorkspaceTablesQuery = () => {
  return `SELECT table_id, row_count FROM __TABLES__;`;
};

type PreparedQueryFn = (
  workspaceId: string,
  connections: DataLakeDataConnection[],
  time: Date,
  query: string
) => string;

const identityPreparedQuery: PreparedQueryFn = (_, __, ___, query) => query;

const _queryWorkspace = async (
  workspaceId: string,
  time: Date,
  query: string,
  prepareQueryFn: PreparedQueryFn
) => {
  const overrideWorkspaceId = process.env.DATALAKE_OVERRIDE_DECI_WORKSPACE_ID;
  const lake = overrideWorkspaceId
    ? await getEnrichedDataLake(
        overrideWorkspaceId,
        fakeFullDatalakeRecord(overrideWorkspaceId)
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
    query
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
          datasetId: `workspaces_${(
            overrideWorkspaceId ?? workspaceId
          ).replaceAll('-', '_')}`,
        },
      })
      .then(([j]) => j.getQueryResults());

    if (!rows) {
      throw notFound('No rows found');
    }
    if (rows.length > MAX_COL_SIZE) {
      throw badData(
        `Result has too much data. Please use a WHERE or a LIMIT clause to filter the result.`
      );
    }
    const fields: Array<{ name?: string; type?: string }> =
      metadata?.schema?.fields ?? [];
    return prepareForJSON(
      rowsToColumns({ rows, fields }),
      Object.fromEntries(
        fields.map((field) => [field.name ?? '', field.type ?? ''])
      )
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

  // TODO: instead of identityPreparedQuery.
  // I have to get the available tables from the workspace,
  // and have them available through a `WITH` statement,
  // So AI doesn't get confused :))))
  return stripUnwantedColumns(
    await _queryWorkspace(
      workspaceId,
      new Date(parsedBody.time),
      parsedBody.query,
      identityPreparedQuery
    )
  );
};

export const queryWorkspaceTables = async (workspaceId: string) => {
  return _queryWorkspace(
    workspaceId,
    new Date(),
    getWorkspaceTablesQuery(),
    identityPreparedQuery
  );
};
