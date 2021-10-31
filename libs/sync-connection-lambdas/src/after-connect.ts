import { HttpResponse } from '@architect/functions';
import { onConnect } from '@decipad/sync-protocol';
import { noop } from '@decipad/utils';
import { getSharedDoc, saveUpdate } from '@decipad/services/shared-doc';
import { send } from './send';
import { broadcast } from './broadcast';

export async function afterConnect({
  connectionId,
  resource,
}: {
  connectionId: string;
  resource: string;
}): Promise<HttpResponse> {
  const doc = await getSharedDoc(resource, connectionId, broadcast);
  let updates = Promise.resolve();
  doc.on('update', (update: Uint8Array) => {
    updates = Promise.all([updates, saveUpdate(resource, update)]).then(noop);
  });
  onConnect(connectionId, doc, send);
  await doc.flush();
  await updates;
  return { statusCode: 200 };
}
