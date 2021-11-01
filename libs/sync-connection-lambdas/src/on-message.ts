import { HttpResponse } from '@architect/functions';
import Boom from '@hapi/boom';
import tables from '@decipad/services/tables';
import { onMessage as onMessageReceived } from '@decipad/sync-protocol';
import { getSharedDoc, saveUpdate } from '@decipad/services/shared-doc';
import { getDefined, noop } from '@decipad/utils';
import { encodeStateAsUpdate } from 'yjs';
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
  await doc.flush();

  let updates = Promise.resolve();
  doc.on('update', (update) => {
    const savePromise = data.docsync.put({
      id: resource,
      seq: `${Date.now()}:${Math.floor(Math.random() * 10000)}`,
      data: Buffer.from(update).toString('base64'),
    });
    updates = Promise.all([updates, savePromise]).then(noop);
  });
  await onMessageReceived(connId, doc, message, trySend);
  await doc.flush();
  const savingMessage = {
    id: resource,
    seq: `${Date.now()}:${Math.floor(Math.random() * 10000)}`,
    data: Buffer.from(encodeStateAsUpdate(doc)).toString('base64'),
  };
  console.log('saving mssage:', savingMessage);
  await data.docsync.put(savingMessage);
  await updates;

  console.log('now docsync is', doc.getArray().toJSON());

  return { statusCode: 200 };
}
