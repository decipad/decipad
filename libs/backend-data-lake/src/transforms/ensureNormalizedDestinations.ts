/* eslint-disable no-await-in-loop */
import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { notFound } from '@hapi/boom';
import { getSourceTransform } from './sources/getSourceTransform';
import { getTargetTableName } from '../utils/getTargetTableName';
import { getDataLakeConnection } from '../utils/getDataLakeConnection';
import { getBigQueryTableNamePrefix } from '../utils/getBigQueryTableNamePrefix';
import { ensureNormalizedDestinationTable } from './ensureNormalizedDestinationTable';
import { getRealm } from '../types';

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

  const client = await getDataLakeConnection(workspaceId);

  for (const targetTable of sourceTransform.targetTables) {
    const fullTargetTableName = getTargetTableName(
      workspaceId,
      getRealm(realm),
      targetTable.tableName
    );

    const [res] = await client.query(
      `SELECT column_name, data_type, is_nullable from ${getBigQueryTableNamePrefix(
        workspaceId
      )}.INFORMATION_SCHEMA.COLUMNS WHERE table_name = '${fullTargetTableName}'`
    );

    // now, we need to ensure that every column in targetTable.columns exists in res
    let needsUpdate = false;
    for (const column of targetTable.columns) {
      const columnExists = res.find((c) => c.column_name === column.name);
      if (!columnExists) {
        needsUpdate = true;
        break;
      }
      if (columnExists.data_type !== column.type) {
        needsUpdate = true;
        break;
      }
      if (columnExists.is_nullable !== column.isNullable) {
        needsUpdate = true;
        break;
      }
    }
    if (needsUpdate) {
      // we need to update the table
      await ensureNormalizedDestinationTable(
        workspaceId,
        sourceTransform.realm,
        sourceTransform.source,
        targetTable.tableName
      );
    } else {
      console.warn(
        `Target table ${fullTargetTableName} exists and has all the necessary column defs`
      );
    }
  }
};
