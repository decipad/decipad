/* eslint-disable no-console */
import { BigQuery } from '@google-cloud/bigquery';
import type { DataRealm, DataSource } from '../types';
import { getSourceTableName } from '../utils/getSourceTableName';
import { getTargetTableName } from '../utils/getTargetTableName';
import { getDataLakeConnection } from '../utils/getDataLakeConnection';
import { getSourceTransform } from './sources/getSourceTransform';
import { applyToTemplate } from '../utils/applyToTemplate';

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

  try {
    await connection.query(
      `CREATE MATERIALIZED VIEW ${targetTableName} AS ${transformSql} `
    );
  } catch (err) {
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
  const connection = await getDataLakeConnection(workspaceId);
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
    console.error('Caught error while checking if table exists', error);
    console.warn(
      'Going to assume that this was because target table did not exist...'
    );
  }
  if (!exists) {
    // drop it
    await connection.query(`DROP VIEW IF EXISTS ${targetTableName}`);
  }
  return createNormalizedTable(
    connection,
    workspaceId,
    realm,
    source,
    entityName
  );
};
