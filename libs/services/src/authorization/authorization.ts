import {
  TableRecordIdentifier,
  PermissionType,
  PermissionRecord,
} from '@decipad/backendtypes';

import tables from '../tables';

export async function isAuthorized(
  resource: string,
  user: TableRecordIdentifier | undefined,
  secret: string | undefined,
  permissionType: PermissionType = 'READ'
): Promise<boolean> {
  const data = await tables();
  const userPermissions: PermissionRecord[] = user
    ? (
        await data.permissions.query({
          IndexName: 'byResourceAndUser',
          KeyConditionExpression:
            'user_id = :user_id and resource_uri = :resource_uri',
          ExpressionAttributeValues: {
            ':user_id': user.id,
            ':resource_uri': canonizeResource(resource),
          },
        })
      ).Items
    : [];
  const secretPermissions = secret
    ? (
        await data.permissions.query({
          IndexName: 'byResourceAndSecret',
          KeyConditionExpression:
            'secret = :secret and resource_uri = :resource_uri',
          ExpressionAttributeValues: {
            ':secret': secret,
            ':resource_uri': canonizeResource(resource),
          },
        })
      ).Items
    : [];

  console.log(secret);
  console.log(userPermissions, secretPermissions);

  return [...userPermissions, ...secretPermissions].some(
    isEnoughPermissionFor(permissionType)
  );
}

function isEnoughPermissionFor(requiredPermissionType: PermissionType) {
  return (existingPermission: PermissionRecord): boolean => {
    if (requiredPermissionType === 'READ') {
      return true;
    }
    if (requiredPermissionType === 'WRITE') {
      return (
        existingPermission.type === 'WRITE' ||
        existingPermission.type === 'ADMIN'
      );
    }
    return existingPermission.type === requiredPermissionType;
  };
}

function canonizeResource(resource: string): string {
  const [type, id] = resource.split('/').filter(notEmpty);
  return `/${type}/${id}`;
}

function notEmpty(str: string): boolean {
  return str.length > 0;
}
