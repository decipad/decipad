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

  await data.docsync.withLock(id, async (ds = { id, _version: 0 }) => {
    const v = nanoid();
    const path = `${id}/${v}`;
    await pads.put(path, encodeStateAsUpdate(doc));
    ds.path = path;
    return ds;
  });
}
