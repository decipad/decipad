import type { SharedType } from '@decipad/slate-yjs';
import type { MyValue } from '@decipad/editor-types';
import { Doc as YDoc } from 'yjs';
import { DynamodbPersistence } from '@decipad/y-dynamodb';
import { toSharedType } from '@decipad/slate-yjs';
import type { EElement, Value } from '@udecode/plate-common';

const createPadContent = async <V extends Value = MyValue>(
  path: string,
  content: EElement<V>[]
): Promise<void> => {
  const doc = new YDoc();
  const provider = new DynamodbPersistence(path, doc);
  const updates: Array<Promise<void>> = [];
  doc.on('update', (update: Uint8Array, origin: unknown) => {
    console.warn('update', path, update.length);
    updates.push(provider.storeUpdate(update, origin));
  });

  toSharedType(doc.getArray() as SharedType, content);

  await provider.flush();
  await Promise.all(updates);
};

export const create = <V extends Value = MyValue>(
  id: string,
  content: EElement<V>[]
): Promise<void> => {
  return createPadContent(`/pads/${id}`, content);
};
