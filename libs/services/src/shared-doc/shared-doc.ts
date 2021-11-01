import { applyUpdate } from 'yjs';
import { BroadcastFunction, WSSharedDoc } from '@decipad/sync-protocol';
import tables, { allPages } from '../tables';

function seq() {
  return `${Date.now()}:${Math.floor(Math.random() * 10000)}`;
}

export async function getSharedDoc(
  id: string,
  myConn: string,
  broadcast: BroadcastFunction
): Promise<WSSharedDoc> {
  const data = await tables();
  const doc = new WSSharedDoc(id, myConn, broadcast);
  let updateCount = 0;

  for await (const ds of allPages(data.docsync, {
    KeyConditionExpression: 'id = :id',
    ExpressionAttributeValues: {
      ':id': id,
    },
  })) {
    if (ds) {
      updateCount += 1;
      doc.transact(() => applyUpdate(doc, Buffer.from(ds.data, 'base64')));
    }
  }

  console.log(`getSharedDoc got ${updateCount} updates`);
  return doc;
}

export async function saveUpdate(
  id: string,
  update: Uint8Array
): Promise<void> {
  const data = await tables();
  const newDocSyncRecord = {
    id,
    seq: seq(),
    data: Buffer.from(update).toString('base64'),
  };
  await data.docsync.put(newDocSyncRecord);
  console.log('saved update', newDocSyncRecord);
}

export async function duplicateSharedDoc(id: string, newId: string) {
  const data = await tables();

  for await (const ds of allPages(data.docsync, {
    KeyConditionExpression: 'id = :id',
    ExpressionAttributeValues: {
      ':id': id,
    },
  })) {
    if (ds) {
      await data.docsync.put({
        id: newId,
        seq: ds.seq,
        data: ds.data,
      });
    }
  }
}
