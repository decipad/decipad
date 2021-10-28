import { HttpResponse } from '@architect/functions';
import Boom from '@hapi/boom';
import tables from '@decipad/services/tables';
import { onMessage as onMessageReceived } from '@decipad/sync-protocol';
import { getSharedDoc, saveSharedDoc } from '@decipad/services/shared-doc';
import { getDefined } from '@decipad/utils';
import { trySend } from './send';
import { broadcast } from './broadcast';

export async function onMessage(
  connId: string,
  message: Uint8Array
): Promise<HttpResponse> {
  const data = await tables();
  const conn = await data.connections.get({ id: connId });
  if (!conn) {
    throw Boom.resourceGone();
  }
  const resource = getDefined(conn.room, 'no room in connection');
  const doc = await getSharedDoc(resource, connId, broadcast);
  await onMessageReceived(connId, doc, message, trySend);
  await doc.flush();
  await saveSharedDoc(resource, doc);
  return { statusCode: 200 };
}
