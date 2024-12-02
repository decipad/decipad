/* eslint-disable no-await-in-loop */
import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { notFound } from '@hapi/boom';
import { getSourceTransform } from './sources/getSourceTransform';
import { getTargetTableName } from '../utils/getTargetTableName';
import { ensureNormalizedDestinationTable } from './ensureNormalizedDestinationTable';
import { getRealm } from '../types';
import { googleBigQueryRootClient } from '../utils/googleBigQueryRootClient';

/* eslint-disable no-console */
export const ensureNormalizedDestinations = async (
  workspaceId: string,
  realm: string,
  provider: string
) => {
  console.warn('ensureNormalizedDestinations', workspaceId, realm, provider);

  const data = await tables();
  const lake = await data.datalakes.get({ id: dataLakeId(workspaceId) });
  if (!lake) {
    throw notFound(`Data lake not found ${dataLakeId(workspaceId)}`);
  }

  const sourceTransform = getSourceTransform(provider);

  const client = await googleBigQueryRootClient();

  for (const targetTable of sourceTransform.targetTables) {
    const fullTargetTableName = getTargetTableName(
      workspaceId,
      getRealm(realm),
      targetTable.tableName
    );

    try {
      const query = `SELECT ${targetTable.columns
        .map((col) => col.name)
        .join(', ')} from ${getTargetTableName(
        workspaceId,
        getRealm(realm),
        targetTable.tableName
      )} LIMIT 1`;
      console.log('Checking if table exists', query);
      await client.query(query);
      console.log('Table exists and contains all columns', fullTargetTableName);
      continue;
    } catch (error) {
      console.error('Caught error while checking if table exists', error);
      console.warn('Table or columns not found, going to create it');
    }

    // now, we need to ensure that every column in targetTable.columns exists in res
    // we need to update the table
    await ensureNormalizedDestinationTable(
      workspaceId,
      sourceTransform.realm,
      sourceTransform.source,
      targetTable.tableName
    );
  }
};
