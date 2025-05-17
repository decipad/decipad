import type { Document, RootDocument } from '@decipad/editor-types';
import { applyUpdate, Doc as YDoc } from 'yjs';
import { DynamodbPersistence } from './y-dynamodb';

export const exportNotebookContent = <
  T extends RootDocument | Document = Document
>(
  id: string,
  remoteUpdates?: string
): Promise<T> => {
  return new Promise((resolve, reject) => {
    const doc = new YDoc();
    const provider = new DynamodbPersistence(`/pads/${id}`, doc);

    let resolved = false;
    const finish = () => {
      if (resolved) {
        return;
      }
      resolved = true;
      if (remoteUpdates) {
        try {
          const update = Buffer.from(remoteUpdates, 'base64');
          applyUpdate(doc, update, 'remote');
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('Failed applying remote updates', err);
        }
      }
      try {
        resolve({ children: doc.getArray().toJSON() } as T);
      } catch (err2) {
        reject(err2);
      }
    };

    try {
      provider.once('fetched', finish);
      provider.whenSynced.catch(() => finish());
    } catch (err) {
      finish();
    }
  });
};
