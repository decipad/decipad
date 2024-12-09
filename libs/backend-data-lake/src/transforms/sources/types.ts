import { DataRealm, DataSource } from '../../types';

export type TargetColumn = {
  name: string;
  type: string;
  isNullable: boolean;
  description: string;
};

export type TargetTable = {
  tableName: string;
  description: string;
  columns: TargetColumn[];
};

export type SourceTransform = {
  realm: DataRealm;
  source: DataSource;
  sourceTableNames: string[];
  targetTables: TargetTable[];
  getTargetTableTransformTemplate: (targetTableName: string) => string;
  sourceIdColumn: (sourceTableName: string) => string;
};
