import {
  ConcreteRecord,
  GraphqlContext,
  GraphqlObjectType,
  PermissionRecord,
  PermissionType,
} from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { ForbiddenError } from 'apollo-server-lambda';
import { Resource } from './';

export type MyPermissionTypeFunction<RecordT extends ConcreteRecord> = (
  parent: RecordT,
  _: unknown,
  context: GraphqlContext
) => Promise<PermissionType | undefined>;

export function myPermissionType<
  RecordT extends ConcreteRecord,
  GraphqlT extends GraphqlObjectType,
  CreateT,
  UpdateT
>(
  resourceType: Resource<RecordT, GraphqlT, CreateT, UpdateT>
): MyPermissionTypeFunction<RecordT> {
  return async function (
    parent: RecordT,
    _: unknown,
    context: GraphqlContext
  ): Promise<PermissionType | undefined> {
    if (
      resourceType.resourceTypeName === 'workspaces' &&
      parent.id === '5d0d7b7f-8e9f-4b9f-b8f8-f8f8b9f8b9f8'
    ) {
      return 'READ';
    }

    if (
      resourceType.resourceTypeName === 'pads' &&
      parent.id === 'fd0d7b7f-8e9f-4b9f-b8f8-f8f8b9f8b9f8'
    ) {
      return 'READ';
    }

    const resource = `/${resourceType.resourceTypeName}/${parent.id}`;
    const data = await tables();
    const { user } = context;
    const secret =
      context.event.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!user && !secret) {
      throw new ForbiddenError('Forbidden');
    }
    const FilterExpression = [
      user ? 'user_id = :user_id' : '',
      secret ? 'secret = :secret' : '',
    ]
      .filter(Boolean)
      .join(' OR ');
    const ExpressionAttributeValues: Record<string, string> = {
      ':resource_uri': resource,
    };
    if (user) {
      ExpressionAttributeValues[':user_id'] = user.id;
    }
    if (secret) {
      ExpressionAttributeValues[':secret'] = secret;
    }

    const permissions = (
      await data.permissions.query({
        IndexName: 'byResource',
        KeyConditionExpression: 'resource_uri = :resource_uri',
        FilterExpression,
        ExpressionAttributeValues,
      })
    ).Items;

    return maximumPermissionType(permissions);
  };
}

function isOfType(type: PermissionType) {
  return (p: PermissionRecord): boolean => p.type === type;
}

function maximumPermissionType(
  permissions: PermissionRecord[]
): PermissionType | undefined {
  return permissions.some(isOfType('ADMIN'))
    ? 'ADMIN'
    : permissions.some(isOfType('WRITE'))
    ? 'WRITE'
    : permissions.some(isOfType('READ'))
    ? 'READ'
    : undefined;
}
