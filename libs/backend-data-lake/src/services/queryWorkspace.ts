import { badData, badRequest, notFound } from '@hapi/boom';
import { getDataLakeConnection } from '../utils/getDataLakeConnection';
import { prepareForJSON, rowsToColumns } from '@decipad/backend-external-db';
import { once } from '@decipad/utils';
import { z } from 'zod';

const createQueryRequestBodyParser = once(() =>
  z.object({
    time: z.number(),
    query: z.string(),
  }),
);

const MAX_COL_SIZE = 10000;
const GET_WORKSPACE_TABLES_QUERY = `SELECT table_id, row_count FROM __TABLES__;`;

const GET_WORKSPACE_TABLES_WITH_TIME_TRAVELING = `
SELECT t.table_id FROM __TABLES__ t
INNER JOIN INFORMATION_SCHEMA.COLUMNS c on c.table_name = t.table_id
WHERE c.column_name = '_valid_from' OR c.column_name = '_valid_to'
GROUP BY t.table_id;
`;

const bigQuery = async (workspaceId: string, query: string) => {
  const id = process.env.DATALAKE_OVERRIDE_DECI_WORKSPACE_ID ?? workspaceId;
  const client = await getDataLakeConnection(workspaceId);

  return client
    .createQueryJob({
      query,
      location: 'EU',
      defaultDataset: {
        projectId: 'datalakedevproject',
        datasetId: `workspaces_${(id).replaceAll('-', '_')}`,
      },
    })
    .then(([j]) => j.getQueryResults());
};

const tableQueryValidator = z.array(
  z.strictObject({
    table_id: z.string(),
  }),
);

const getWithStatement =
  (time: Date) =>
  (tableName: string): string => {
    return `${tableName} AS (
    SELECT *
    FROM ${tableName}
    WHERE
    _valid_from <= CAST("${time.toISOString()}" as TIMESTAMP) AND
    _valid_to > CAST("${time.toISOString()}" as TIMESTAMP))`;
  };

const prepareQuery = async (workspaceId: string, date: Date, query: string) => {
  const [rows] = await bigQuery(
    workspaceId,
    GET_WORKSPACE_TABLES_WITH_TIME_TRAVELING,
  );

  const tableRows = tableQueryValidator.parse(rows);
  const withStatement = `WITH ${tableRows
    .map((row) => row.table_id)
    .map(getWithStatement(date))
    .join(',')}`;

  return `${withStatement} ${query}`;
};

const _queryWorkspace = async (
  workspaceId: string,
  time: Date,
  _query: string,
) => {
  const query = await prepareQuery(workspaceId, time, _query);
  // eslint-disable-next-line no-console
  console.warn('preparedQuery', query);

  try {
    const [rows, , metadata] = await bigQuery(workspaceId, query);

    if (!rows) {
      throw notFound('No rows found');
    }

    if (rows.length > MAX_COL_SIZE) {
      throw badData(
        `Result has too much data.Please use a WHERE or a LIMIT clause to filter the result.`,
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
    throw badRequest(`Failed to query workspace: ${(e as Error).message} `, {
      query,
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
    throw badRequest(`Invalid request body:${(e as Error).message} `);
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
    ),
  );
};

export const queryWorkspaceTables = async (workspaceId: string) => {
  return _queryWorkspace(workspaceId, new Date(), GET_WORKSPACE_TABLES_QUERY);
};
