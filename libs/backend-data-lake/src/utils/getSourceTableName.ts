import { DataRealm, DataSource } from '../types';
import { getBigQueryTableNamePrefix } from './getBigQueryTableNamePrefix';

export const getSourceTableName = (
  workspaceId: string,
  realm: DataRealm,
  source: DataSource,
  entityName: string
) => {
  return `${getBigQueryTableNamePrefix(
    workspaceId
  )}.${realm}_${source}_${entityName}`;
};
