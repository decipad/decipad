import { NotebookValue } from '@decipad/editor-types';
import { DynamodbPersistence } from '@decipad/y-dynamodb';
import { applyUpdate, Doc as YDoc } from 'yjs';

export const exportNotebookContent = (
  id: string,
  remoteUpdates?: string
): Promise<NotebookValue> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new YDoc();
      const provider = new DynamodbPersistence(`/pads/${id}`, doc);
      provider.once('fetched', () => {
        if (remoteUpdates) {
          const update = Buffer.from(remoteUpdates, 'base64');
          applyUpdate(doc, update, 'remote');
        }
        try {
          resolve(doc.getArray().toJSON() as NotebookValue);
        } catch (err2) {
          reject(err2);
        }
      });
    } catch (err) {
      reject(err);
    }
  });
};
