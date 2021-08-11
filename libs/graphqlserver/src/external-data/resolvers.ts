import { UserInputError } from 'apollo-server-lambda';
import { nanoid } from 'nanoid';
import {
  ExternalDataSourceCreateInput,
  ExternalDataSourceUpdateInput,
  ExternalDataSourceRecord,
  GraphqlContext,
  ID,
  PermissionType,
} from '@decipad/backendtypes';
import tables from '@decipad/services/tables';
import {
  create as createResourcePermission,
  removeAllPermissionsFor,
} from '@decipad/services/permissions';
import { create as createUser } from '@decipad/services/users';
import { create as createInvite } from '@decipad/services/invites';
import Resource from '@decipad/graphqlresource';
import { check } from '../authorization';

const externalDataResource = Resource({
  resourceTypeName: 'externaldatasources',
  dataTable: async () => (await tables()).externaldatasources,
  toGraphql: (d: ExternalDataSourceRecord) => ({
    ...d,
    dataPath: dataPathFor(d),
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
});

const resolvers = {
  Query: {
    getExternalDataSource: externalDataResource.getById,
  },

  Mutation: {
    createExternalDataSource: externalDataResource.create,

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

    async shareExternalDataSourceWithEmail(
      _: any,
      {
        externalDataSourceId,
        email,
        permissionType,
      }: {
        externalDataSourceId: ID;
        email: string;
        permissionType: PermissionType;
      },
      context: GraphqlContext
    ) {
      const resource = `/externaldatasources/${externalDataSourceId}`;
      const actingUser = await check(resource, context, 'ADMIN');
      const data = await tables();
      const dataSource = await data.externaldatasources.get({
        id: externalDataSourceId,
      });
      if (!dataSource) {
        throw new UserInputError('No such workspace');
      }

      const emailKeyId = `email:${email}`;
      const emailKey = await data.userkeys.get({ id: emailKeyId });
      if (emailKey) {
        return await resolvers.Mutation.shareExternalDataSourceWithUser(
          _,
          {
            externalDataSourceId,
            userId: emailKey.user_id,
            permissionType,
          },
          context
        );
      }

      const newUser = await createUser({
        name: email,
        email: email,
      });

      await createInvite({
        resourceType: 'externaldatasources',
        resourceId: externalDataSourceId,
        resourceName: dataSource.name,
        user: newUser,
        email,
        invitedByUser: actingUser,
        permission: permissionType,
        canComment: false,
      });
    },
  },
};

function dataPathFor(externalDataSource: ExternalDataSourceRecord): string {
  return `/externaldatasources/${externalDataSource.id}`;
}

export default resolvers;
