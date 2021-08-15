import { nanoid } from 'nanoid';
import {
  ExternalDataSourceCreateInput,
  ExternalDataSourceUpdateInput,
  ExternalDataSourceRecord,
} from '@decipad/backendtypes';
import tables from '@decipad/services/tables';
import Resource from '@decipad/graphqlresource';
import { app } from '@decipad/config';

function dataPathFor(externalDataSource: ExternalDataSourceRecord): string {
  const { urlBase, apiPathBase } = app();
  return `${urlBase}${apiPathBase}/externaldatasources/${externalDataSource.id}`;
}

function authPathFor(externalDataSource: ExternalDataSourceRecord): string {
  return `${dataPathFor(externalDataSource)}/auth`;
}

const externalDataResource = Resource({
  resourceTypeName: 'externaldatasources',
  humanName: 'external data source',
  dataTable: async () => (await tables()).externaldatasources,
  toGraphql: (d: ExternalDataSourceRecord) => ({
    ...d,
    dataPath: dataPathFor(d),
    authPath: authPathFor(d),
  }),
  newRecordFrom: ({
    dataSource,
  }: {
    dataSource: ExternalDataSourceCreateInput;
  }) => ({
    id: nanoid(),
    name: dataSource.name,
    provider: dataSource.provider,
    externalId: dataSource.externalId,
  }),
  updateRecordFrom: (
    record: ExternalDataSourceRecord,
    { dataSource }: { dataSource: ExternalDataSourceUpdateInput }
  ) => {
    return {
      ...record,
      ...dataSource,
    };
  },
});

const resolvers = {
  Query: {
    getExternalDataSource: externalDataResource.getById,
  },

  Mutation: {
    createExternalDataSource: externalDataResource.create,
    updateExternalDataSource: externalDataResource.update,
    removeExternalDataSource: externalDataResource.remove,
    shareExternalDataSourceWithUser: externalDataResource.shareWithUser,
    unshareExternalDataSourceWithUser: externalDataResource.unshareWithUser,
    shareExternalDataSourceWithRole: externalDataResource.shareWithRole,
    unshareExternalDataSourceWithRole: externalDataResource.unshareWithRole,
    shareExternalDataSourceWithEmail: externalDataResource.shareWithEmail,
  },

  ExternalDataSource: {
    access: externalDataResource.access,
    async keys(externalDataSource: ExternalDataSourceRecord) {
      const data = await tables();
      const keys = (
        await data.externaldatasourcekeys.query({
          IndexName: 'byExternalDataSourceId',
          KeyConditionExpression:
            'externaldatasource_id = :externaldatasource_id',
          ExpressionAttributeValues: {
            ':externaldatasource_id': externalDataSource.id,
          },
        })
      ).Items;
      return keys;
    },
  },
};

export default resolvers;
