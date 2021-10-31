import { HttpResponse } from '@architect/functions';
import Boom from '@hapi/boom';
import tables from '@decipad/services/tables';
import { onMessage as onMessageReceived } from '@decipad/sync-protocol';
import { getSharedDoc, saveUpdate } from '@decipad/services/shared-doc';
import { getDefined, noop } from '@decipad/utils';
import { trySend } from './send';
import { broadcast } from './broadcast';

function idFromRoom(room: string): string {
  const parts = room.split('/');
  return parts[parts.length - 1];
}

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
  const id = idFromRoom(resource);
  const doc = await getSharedDoc(resource, connId, broadcast);

  let updates = Promise.resolve();
  doc.on('update', (update: Uint8Array) => {
    const newUpdate = saveUpdate(id, update);
    updates = Promise.all([updates, newUpdate]).then(noop);
  });
  await onMessageReceived(connId, doc, message, trySend);
  await doc.flush();
  await updates;
  return { statusCode: 200 };
}
