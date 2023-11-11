import { Doc as YDoc } from 'yjs';
import { SyncElement, applySlateOps } from '@decipad/slate-yjs';
import { nanoid } from 'nanoid';
import { IndexeddbPersistence } from '@decipad/y-indexeddb';
import { slateYjsSymbol } from './docsync';

export async function initNewDocument(docId: string): Promise<void> {
  console.log('initNewDocument', docId);
  const doc = new YDoc();
  const persistence = new IndexeddbPersistence(docId, doc);
  const x = doc.getArray<SyncElement>();

  await persistence.whenSynced;

  console.log('AAA');
  applySlateOps(
    x,
    [
      {
        type: 'insert_node',
        path: [0],
        node: {
          type: 'title',
          id: nanoid(),
          children: [{ text: 'Welcome to Decipad!' }],
        },
      },
      {
        type: 'insert_node',
        path: [1],
        node: {
          type: 'tab',
          id: 'tab',
          children: [
            { type: 'p', id: nanoid(), children: [{ text: 'from test' }] },
          ],
        },
      },
    ],
    slateYjsSymbol
  );

  console.log('B');
  await persistence.flush();
  doc.destroy();

  console.log('ydoc', x.toJSON());
}
