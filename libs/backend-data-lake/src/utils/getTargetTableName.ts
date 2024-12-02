import { DataRealm } from '../types';
import { getBigQueryTableNamePrefix } from './getBigQueryTableNamePrefix';

export const getLocalTableName = (realm: DataRealm, tableName: string) =>
  `${realm}_${tableName}`;

export const getTargetTableName = (
  workspaceId: string,
  realm: DataRealm,
  tableName: string
) => {
  return `${getBigQueryTableNamePrefix(workspaceId)}.${getLocalTableName(
    realm,
    tableName
  )}`;
};
