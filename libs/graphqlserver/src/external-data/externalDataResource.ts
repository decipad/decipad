import { ExternalDataSourceRecord } from '@decipad/backendtypes';
import { app } from '@decipad/backend-config';
import Resource from '@decipad/graphqlresource';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import {
  ExternalDataSource,
  ExternalDataSourceCreateInput,
  ExternalDataSourceUpdateInput,
  ExternalProvider,
} from '@decipad/graphqlserver-types';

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
    return {
      ...record,
      // Sub resolvers will find these.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      access: {} as any,
      keys: [],
    } satisfies ExternalDataSource;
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
      padId,
      workspace_id: workspaceId,
      provider: provider as ExternalDataSourceRecord['provider'],
      externalId,
      dataSourceName,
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
