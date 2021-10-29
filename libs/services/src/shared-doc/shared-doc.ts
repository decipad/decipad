import { queues } from '@architect/functions';
import { nanoid } from 'nanoid';
import { applyUpdate, encodeStateAsUpdate } from 'yjs';
import { BroadcastFunction, WSSharedDoc } from '@decipad/sync-protocol';
import tables from '../tables';
import * as pads from '../blobs/pads';

export async function getSharedDoc(
  id: string,
  myConn: string,
  broadcast: BroadcastFunction
): Promise<WSSharedDoc> {
  const data = await tables();
  const doc = new WSSharedDoc(id, myConn, broadcast);
  const ds = await data.docsync.get({ id });
  if (ds && ds.path) {
    const update = await pads.get(ds.path);
    if (update) {
      applyUpdate(doc, update);
    }
  }
  return doc;
}

export async function saveSharedDoc(
  id: string,
  doc: WSSharedDoc
): Promise<void> {
  const data = await tables();
  const pathsToRemove: string[] = [];

  await data.docsync.withLock(id, async (docsync = { id, _version: 0 }) => {
    const { path: previousPath } = docsync;
    if (previousPath) {
      pathsToRemove.push(previousPath);
      console.log('pushed previous path to remove', previousPath);
      const previousDoc = await pads.get(previousPath);
      if (previousDoc != null) {
        applyUpdate(doc, previousDoc);
      }
    }
    const v = nanoid();
    const path = `${id}/${v}`;
    await pads.put(path, encodeStateAsUpdate(doc));
    docsync.path = path;
    return docsync;
  });

  if (pathsToRemove.length > 0) {
    console.log('remove-old-docs', pathsToRemove);
    await queues.publish({
      name: 'remove-old-docs',
      payload: pathsToRemove,
      delaySeconds: 60, // don't remove immediately, some clients may still need old versions
    });
  }
}
