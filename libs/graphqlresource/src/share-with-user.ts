import { UserInputError } from 'apollo-server-lambda';
import {
  ID,
  GraphqlContext,
  ConcreteRecord,
  GraphqlObjectType,
  PermissionType,
} from '@decipad/backendtypes';
import { create as createResourcePermission } from '@decipad/services/permissions';
import { check } from './authorization';
import { Resource } from './';

export type ShareWithUserArgs = {
  id: ID;
  userId: ID;
  permissionType: PermissionType;
};

export type ShareWithUserFunction = (
  _: any,
  args: ShareWithUserArgs,
  context: GraphqlContext
) => Promise<void>;

export function shareWithUser<
  RecordT extends ConcreteRecord,
  GraphqlT extends GraphqlObjectType,
  CreateInputT,
  UpdateInputT
>(
  resourceType: Resource<RecordT, GraphqlT, CreateInputT, UpdateInputT>
): ShareWithUserFunction {
  return async function (
    _: any,
    args: ShareWithUserArgs,
    context: GraphqlContext
  ) {
    const resource = `/${resourceType.resourceTypeName}/${args.id}`;
    const actorUser = await check(resource, context, 'ADMIN');

    const data = await resourceType.dataTable();
    const externalDataSource = await data.get({ id: args.id });
    if (!externalDataSource) {
      throw new UserInputError('no such external data source');
    }

    await createResourcePermission({
      userId: args.userId,
      givenByUserId: actorUser.id,
      resourceUri: resource,
      type: args.permissionType,
    });
  };
}
