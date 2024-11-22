import { DataRealm, DataSource } from '../../types';

export type TargetColumn = {
  name: string;
  type: string;
  isNullable: boolean;
};

export type TargetTable = {
  tableName: string;
  columns: TargetColumn[];
};

export type SourceTransform = {
  realm: DataRealm;
  source: DataSource;
  sourceTableNames: string[];
  targetTables: TargetTable[];
  getTargetTableTransformTemplate: (targetTableName: string) => string;
};
