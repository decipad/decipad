import assert from 'assert';
import { nanoid } from 'nanoid';
import { TableRecordChanges, DocSyncRecord } from '@decipad/backendtypes';
import tables from '@decipad/services/tables';
import { WSSharedDoc } from '@decipad/sync-protocol';
import { broadcast } from '@decipad/sync-connection-lambdas';
import { applyUpdate, encodeStateAsUpdate } from 'yjs';
import handle from '../handle';

export const handler = handle(docSyncChangesHandler);

async function docSyncChangesHandler(event: TableRecordChanges<DocSyncRecord>) {
  assert.strictEqual(event.table, 'docsync');

  if (event.action === 'put') {
    await handleDocSyncCreate(event.args);
  }
}

async function handleDocSyncCreate({ id }: DocSyncRecord) {
  // let's try and compact docsync entries
  // const data = await tables();
  // const doc = new WSSharedDoc(id, nanoid(), broadcast);
  // const parts = (
  //   await data.docsync.query({
  //     KeyConditionExpression: 'id = :id',
  //     ExpressionAttributeValues: {
  //       ':id': id,
  //     },
  //   })
  // ).Items;

  // if (parts.length > 1) {
  //   for (const part of parts) {
  //     applyUpdate(doc, Buffer.from(part.data, 'base64'));
  //   }

  //   await data.docsync.put(
  //     {
  //       id,
  //       seq: `${Date.now()}:${nanoid()}`,
  //       data: Buffer.from(encodeStateAsUpdate(doc)).toString('base64'),
  //     },
  //     true
  //   );

  //   console.log(
  //     'docsync-changes. now doc is',
  //     doc.getArray().toJSON()
  //   );

  //   for (const part of parts) {
  //     data.docsync.delete({ id: part.id, seq: part.seq }, true);
  //   }
  // }

  return { statusCode: 200 };
}
