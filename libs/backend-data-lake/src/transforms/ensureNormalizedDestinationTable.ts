/* eslint-disable no-console */
import { BigQuery } from '@google-cloud/bigquery';
import type { DataRealm, DataSource } from '../types';
import { getSourceTableName } from '../utils/getSourceTableName';
import { getTargetTableName } from '../utils/getTargetTableName';
import { getSourceTransform } from './sources/getSourceTransform';
import { applyToTemplate } from '../utils/applyToTemplate';
import { googleBigQueryRootClient } from '../utils/googleBigQueryRootClient';

const createNormalizedTable = async (
  connection: BigQuery,
  workspaceId: string,
  realm: DataRealm,
  source: DataSource,
  entityName: string
) => {
  const targetTableName = getTargetTableName(workspaceId, realm, entityName);

  const transform = getSourceTransform(source);
  const targetTableTransform =
    transform.getTargetTableTransformTemplate(entityName);

  const fullSourceTableNames = Object.fromEntries(
    transform.sourceTableNames.map((t) => [
      t,
      getSourceTableName(workspaceId, realm, source, t),
    ])
  );

  const transformSql = applyToTemplate(
    targetTableTransform,
    fullSourceTableNames
  );

  console.warn(
    `Creating materialized view ${targetTableName} from ${transformSql}`
  );
  try {
    await connection.query(
      `CREATE MATERIALIZED VIEW ${targetTableName} AS ${transformSql} `
    );
    console.warn(`Created materialized view ${targetTableName}`);
  } catch (err) {
    console.error('transformSql', transformSql);
    console.error('Caught error while creating materialized view', err);
    throw err;
  }
};

export const ensureNormalizedDestinationTable = async (
  workspaceId: string,
  realm: DataRealm,
  source: DataSource,
  entityName: string
) => {
  const connection = await googleBigQueryRootClient();
  const targetTableName = getTargetTableName(workspaceId, realm, entityName);

  let exists = false;
  try {
    // check whether the target table exists using connection
    const [targetTableExists] = await connection.query(
      `SELECT 1 FROM ${targetTableName} LIMIT 1`
    );
    if (targetTableExists) {
      exists = true;
    }
  } catch (error) {
    if ((error as Error & { code: number }).code === 404) {
      console.warn('Table does not exist');
    } else {
      console.error('Caught error while checking if table exists', error);
      throw error;
    }
  }
  if (exists) {
    // drop it
    console.warn(`Dropping materialized view ${targetTableName}`);
    await connection.query(
      `DROP MATERIALIZED VIEW IF EXISTS ${targetTableName}`
    );
  }
  return createNormalizedTable(
    connection,
    workspaceId,
    realm,
    source,
    entityName
  );
};
