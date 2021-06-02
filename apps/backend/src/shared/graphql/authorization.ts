import { ForbiddenError } from 'apollo-server-lambda';
import { isAuthorized } from '../authorization';

function requireUser(context: any) {
  if (!context.user) {
    throw new ForbiddenError('Forbidden');
  }
  return context.user;
}

async function graphqlIsAuthorized(resource: string, context: any, permissionType: PermissionType = 'READ') {
  const user = requireUser(context);
  return await isAuthorized(resource, user, permissionType);
}

async function check(resource: string, context: any, permissionType: PermissionType) {
  const user = requireUser(context);

  if (!(await graphqlIsAuthorized(resource, context, permissionType))) {
    throw new ForbiddenError('Forbidden');
  }

  return user;
}

exports.requireUser = requireUser;
exports.isAuthorized = graphqlIsAuthorized;
exports.check = check;
