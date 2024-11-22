import { DataRealm } from '../types';
import { getBigQueryTableNamePrefix } from './getBigQueryTableNamePrefix';

export const getTargetTableName = (
  workspaceId: string,
  realm: DataRealm,
  tableName: string
) => {
  return `${getBigQueryTableNamePrefix(workspaceId)}.${realm}_${tableName}`;
};
