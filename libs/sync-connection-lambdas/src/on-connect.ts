import { queues, HttpResponse } from '@architect/functions';
import Boom from '@hapi/boom';
import { AuthResult } from '@decipad/services/authentication';
import { isAuthorized } from '@decipad/services/authorization';
import tables from '@decipad/services/tables';

export async function onConnect(
  connId: string,
  resource: string,
  auth: AuthResult
): Promise<HttpResponse> {
  if (
    !(await isAuthorized({
      resource,
      user: auth.user,
      secret: auth.secret,
      permissionType: 'READ',
    }))
  ) {
    throw Boom.unauthorized();
  }

  const data = await tables();
  await data.connections.put({
    id: connId,
    user_id: auth.user?.id,
    room: resource,
    secret: auth.secret,
  });

  await queues.publish({
    name: 'sync-after-connect',
    payload: {
      connectionId: connId,
      resource,
    },
  });

  return { statusCode: 200 };
}
