import {
  ExternalDataSourceCreateInput,
  ExternalDataSourceUpdateInput,
  ExternalDataSourceRecord,
  GraphqlContext,
  ID,
  PermissionType,
} from '@decipad/backendtypes';
import { create as createPermission } from '@decipad/services/permissions';
import tables from '@decipad/services/tables';
import {
  create as createResourcePermission,
  removeAllPermissionsFor,
} from '@decipad/services/permissions';
import { UserInputError } from 'apollo-server-lambda';
import { nanoid } from 'nanoid';
import { check, requireUser } from '../authorization';

export default {
  Query: {
    async getExternalDataSource(
      _: any,
      { id }: { id: ID },
      context: GraphqlContext
    ) {
      await check(`/externaldatasources/${id}`, context, 'READ');
      const data = await tables();
      const dataSource = await data.externaldatasources.get({ id });
      if (!dataSource) {
        throw new UserInputError('No such external data source');
      }

      return {
        ...dataSource,
        dataPath: dataPathFor(dataSource),
      };
    },
    // getExternalDataSources(_: any, { page }: { page: PageInput }, context: GraphqlContext) {
    //   const user = requireUser(context);
    // }
  },

  Mutation: {
    async createExternalDataSource(
      _: any,
      { dataSource }: { dataSource: ExternalDataSourceCreateInput },
      context: GraphqlContext
    ) {
      const user = requireUser(context);
      const data = await tables();

      const newExternalDataSource = {
        id: nanoid(),
        name: dataSource.name,
        provider: dataSource.provider,
        externalId: dataSource.externalId,
      };
      await data.externaldatasources.create(newExternalDataSource);

      await createPermission({
        userId: user.id,
        givenByUserId: user.id,
        resourceType: 'externaldatasources',
        resourceId: newExternalDataSource.id,
        type: 'ADMIN',
      });

      return {
        ...newExternalDataSource,
        dataPath: dataPathFor(newExternalDataSource),
      };
    },

    async updateExternalDataSource(
      _: any,
      { id, dataSource }: { id: ID; dataSource: ExternalDataSourceUpdateInput },
      context: GraphqlContext
    ) {
      await check(`/externaldatasources/${id}`, context, 'WRITE');
      const data = await tables();
      const oldDataSource = await data.externaldatasources.get({ id });
      if (!dataSource) {
        throw new UserInputError('No such external data source');
      }

      const updatedDataSource = {
        ...oldDataSource,
        ...dataSource,
      };
      await data.externaldatasources.put(
        updatedDataSource as ExternalDataSourceRecord
      );

      return {
        ...updatedDataSource,
        dataPath: dataPathFor(updatedDataSource as ExternalDataSourceRecord),
      };
    },

    async removeExternalDataSource(
      _: any,
      { id }: { id: ID },
      context: GraphqlContext
    ) {
      const resource = `/externaldatasources/${id}`;
      await check(resource, context, 'ADMIN');
      const data = await tables();
      await Promise.all([
        data.externaldatasources.delete({ id }),
        removeAllPermissionsFor(resource),
      ]);
    },

    async shareExternalDataSourceWithUser(
      _: any,
      {
        externalDataSourceId,
        userId,
        permissionType,
      }: {
        externalDataSourceId: ID;
        userId: ID;
        permissionType: PermissionType;
      },
      context: GraphqlContext
    ) {
      const resource = `/externaldatasources/${externalDataSourceId}`;
      const actorUser = await check(resource, context, 'ADMIN');

      const data = await tables();
      const externalDataSource = await data.externaldatasources.get({
        id: externalDataSourceId,
      });
      if (!externalDataSource) {
        throw new UserInputError('no such external data source');
      }

      await createResourcePermission({
        userId,
        givenByUserId: actorUser.id,
        resourceUri: resource,
        type: permissionType,
      });
    },

    async unshareExternalDataSourceWithUser(
      _: any,
      {
        externalDataSourceId,
        userId,
      }: {
        externalDataSourceId: ID;
        userId: ID;
      },
      context: GraphqlContext
    ) {
      const resource = `/externaldatasources/${externalDataSourceId}`;
      await check(resource, context, 'ADMIN');
      const data = await tables();
      await data.permissions.delete({
        id: `/users/${userId}/roles/null${resource}`,
      });
    },

    async shareExternalDataSourceWithRole(
      _: any,
      {
        externalDataSourceId,
        roleId,
        permissionType,
      }: {
        externalDataSourceId: ID;
        roleId: ID;
        permissionType: PermissionType;
      },
      context: GraphqlContext
    ) {
      const resource = `/externaldatasources/${externalDataSourceId}`;
      const actorUser = await check(resource, context, 'ADMIN');
      await createResourcePermission({
        roleId,
        givenByUserId: actorUser.id,
        resourceUri: resource,
        type: permissionType,
      });
    },

    async unshareExternalDataSourceWithRole(
      _: any,
      {
        externalDataSourceId,
        roleId,
      }: {
        externalDataSourceId: ID;
        roleId: ID;
      },
      context: GraphqlContext
    ) {
      const resource = `/externaldatasources/${externalDataSourceId}`;
      await check(resource, context, 'ADMIN');
      const data = await tables();
      await data.permissions.delete({
        id: `/users/null/roles/${roleId}${resource}`,
      });
    },
  },
};

function dataPathFor(externalDataSource: ExternalDataSourceRecord): string {
  return `/externaldatasources/${externalDataSource.id}`;
}
