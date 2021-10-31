import Boom from '@hapi/boom';
import { HttpResponse } from '@architect/functions';
import tables from '@decipad/services/tables';
import { onDisconnect as onDisconnecProtocol } from '@decipad/sync-protocol';
import { getSharedDoc, saveUpdate } from '@decipad/services/shared-doc';
import { getDefined, noop } from '@decipad/utils';
import { broadcast } from './broadcast';

export async function onDisconnect(connId: string): Promise<HttpResponse> {
  const data = await tables();
  const conn = await data.connections.get({ id: connId });
  if (!conn) {
    throw Boom.resourceGone();
  }

  const resource = getDefined(conn.room, 'no room in connection');
  const doc = await getSharedDoc(resource, connId, broadcast);
  let updates = Promise.resolve();
  doc.on('update', (update: Uint8Array) => {
    updates = Promise.all([updates, saveUpdate(resource, update)]).then(noop);
  });
  onDisconnecProtocol(connId, doc);
  await doc.flush();
  await updates;
  await data.connections.delete({ id: connId });

  return { statusCode: 200 };
}
