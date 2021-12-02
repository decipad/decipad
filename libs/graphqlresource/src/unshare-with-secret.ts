import { UserInputError } from 'apollo-server-lambda';
import {
  ID,
  GraphqlContext,
  ConcreteRecord,
  GraphqlObjectType,
  PermissionType,
} from '@decipad/backendtypes';
import {
  getSecretPermissions,
  getSecretConnections,
} from '@decipad/services/permissions';
import tables from '@decipad/services/tables';
import { expectAuthenticatedAndAuthorized } from './authorization';
import { Resource } from './';

export type UnshareWithSecretArgs = {
  id: ID;
  permissionType: PermissionType;
};

export type UnshareWithSecretFunction = (
  _: any,
  args: UnshareWithSecretArgs,
  context: GraphqlContext
) => Promise<boolean>;

export function unshareWithSecret<
  RecordT extends ConcreteRecord,
  GraphqlT extends GraphqlObjectType,
  CreateInputT,
  UpdateInputT
>(
  resourceType: Resource<RecordT, GraphqlT, CreateInputT, UpdateInputT>
): UnshareWithSecretFunction {
  return async function (
    _: any,
    args: UnshareWithSecretArgs,
    context: GraphqlContext
  ) {
    const resource = `/${resourceType.resourceTypeName}/${args.id}`;

    await expectAuthenticatedAndAuthorized(resource, context, 'ADMIN');

    const data = await resourceType.dataTable();
    const record = await data.get({ id: args.id });
    if (!record) {
      throw new UserInputError(`no such ${resourceType.humanName}`);
    }

    const secrets = new Set<string>();
    const existingPermissions = await getSecretPermissions({
      resourceUri: resource,
      permissionType: args.permissionType,
    });

    for (const perm of existingPermissions) {
      if (perm.secret) {
        secrets.add(perm.secret);
      }
      await data.delete({ id: perm.id });
    }

    const moreData = await tables();
    for (const secret of secrets) {
      const secretConnections = await getSecretConnections(secret);
      for (const secretConnection of secretConnections) {
        await moreData.connections.delete({ id: secretConnection.id });
      }
    }

    return true;
  };
}
