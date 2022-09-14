import { DynamodbPersistence } from '@decipad/y-dynamodb';
import { mergeUpdates, Doc as YDoc } from 'yjs';

const getUpdates = async (notebookId: string): Promise<Uint8Array[]> => {
  return new Promise((resolve, reject) => {
    try {
      const updates: Uint8Array[] = [];
      const doc = new YDoc();
      const provider = new DynamodbPersistence(`/pads/${notebookId}`, doc);
      doc.on('update', (update: Uint8Array) => {
        updates.push(update);
      });
      provider.once('fetched', () => {
        resolve(updates);
      });
    } catch (err) {
      reject(err);
    }
  });
};

const encode = (buf: Uint8Array) => Buffer.from(buf).toString('base64');

export const getNotebookInitialState = async (
  notebookId: string
): Promise<string> => {
  return encode(mergeUpdates(await getUpdates(notebookId)));
};
