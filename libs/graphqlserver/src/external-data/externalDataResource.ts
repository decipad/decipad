import { ExternalDataSourceRecord } from '@decipad/backendtypes';
import { app } from '@decipad/backend-config';
import Resource from '@decipad/graphqlresource';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import {
  ExternalDataSource,
  ExternalDataSourceUpdateInput,
  ExternalProvider,
} from '@decipad/graphqlserver-types';
import omit from 'lodash.omit';
import { ExternalDataSourceCreateInput } from '@decipad/graphql-client';

const isDatabaseSource = new Set<ExternalProvider>([
  'postgresql',
  'mysql',
  'oracledb',
  'cockroachdb',
  'redshift',
  'mariadb',
]);

function baseUrlFor(externalDataSource: ExternalDataSource): string {
  const { urlBase, apiPathBase } = app();
  return `${urlBase}${apiPathBase}/externaldatasources/${
    isDatabaseSource.has(externalDataSource.provider) ? 'db/' : ''
  }${externalDataSource.id}`;
}

export function dataUrlFor(externalDataSource: ExternalDataSource): string {
  return `${baseUrlFor(externalDataSource)}/data`;
}

export function authUrlFor(externalDataSource: ExternalDataSource): string {
  return `${baseUrlFor(externalDataSource)}/auth`;
}

export const externalDataResource = Resource<
  ExternalDataSourceRecord,
  ExternalDataSource,
  ExternalDataSourceCreateInput,
  { dataSource: ExternalDataSourceUpdateInput }
>({
  resourceTypeName: 'externaldatasources',
  humanName: 'external data source',
  dataTable: async () => (await tables()).externaldatasources,
  toGraphql: (record) => {
    if (record.workspace_id) {
      return {
        ...omit(record, 'workspace_id'),
        workspaceId: record.workspace_id,
        // Sub resolvers will find these.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        access: {} as any,
        keys: [],
      };
    }

    if (record.padId) {
      return {
        ...record,
        padId: record.padId,
        // Sub resolvers will find these.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        access: {} as any,
        keys: [],
      };
    }

    throw new Error('Impossible branch');
  },
  newRecordFrom: ({
    name,
    padId,
    workspace_id: workspaceId,
    provider,
    externalId,
    dataSourceName,
  }) => {
    const eds: ExternalDataSourceRecord = {
      id: nanoid(),
      name,
      padId: padId as string,
      workspace_id: workspaceId as string,
      provider: provider as ExternalDataSourceRecord['provider'],
      externalId,
      dataSourceName: dataSourceName!,
    };
    return eds;
  },
  updateRecordFrom: (record, { dataSource }) => {
    return {
      ...record,
      ...dataSource,
    };
  },
  skipPermissions: true,
});
