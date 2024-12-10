import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { notFound } from '@hapi/boom';
import { getSourceTransform } from '../transforms/sources/getSourceTransform';

export type ColumnSchema = {
  name: string;
  type: string;
  description: string;
};

export type TableSchema = {
  name: string;
  columns: Array<ColumnSchema>;
};

export type RealmSchema = {
  name: string;
  tables: Array<TableSchema>;
};

export type WorkspaceSchema = {
  realms: Array<RealmSchema>;
};

export const getWorkspaceSchema = async (
  workspaceId: string
): Promise<WorkspaceSchema> => {
  const lake = await (
    await tables()
  ).datalakes.get({ id: dataLakeId(workspaceId) });
  if (!lake) {
    throw notFound('Workspace data lake not found');
  }
  const { connections = [] } = lake;

  return {
    realms: connections.map((c) => {
      const sourceTransform = getSourceTransform(c.source);
      return {
        name: sourceTransform.realm,
        tables: sourceTransform.targetTables.map((t) => ({
          name: t.tableName,
          columns: t.columns,
        })),
      };
    }),
  };
};
