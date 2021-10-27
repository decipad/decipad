import Boom from '@hapi/boom';
import { HttpResponse } from '@architect/functions';
import tables from '@decipad/services/tables';
import { onDisconnect as onDisconnecProtocol } from '@decipad/sync-protocol';
import { getSharedDoc, saveSharedDoc } from '@decipad/services/shared-doc';
import { getDefined } from '@decipad/utils';
import { broadcast } from './broadcast';

export async function onDisconnect(connId: string): Promise<HttpResponse> {
  const data = await tables();
  const conn = await data.connections.get({ id: connId });
  if (!conn) {
    throw Boom.resourceGone();
  }

  const resource = getDefined(conn.room, 'no room in connection');
  const doc = await getSharedDoc(resource, connId, broadcast);
  onDisconnecProtocol(connId, doc);
  await doc.flush();
  await saveSharedDoc(resource, doc);
  await data.connections.delete({ id: connId });

  return { statusCode: 200 };
}
