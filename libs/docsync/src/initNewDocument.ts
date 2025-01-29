import { Doc as YDoc } from 'yjs';
import type { SyncElement } from '@decipad/slate-yjs';
import { applySlateOps } from '@decipad/slate-yjs';
import { nanoid } from 'nanoid';
import { IndexeddbPersistence } from '@decipad/y-indexeddb';
import { slateYjsSymbol } from './docsync';
import { isFlagEnabled } from '@decipad/feature-flags';
import { starterNotebook } from './initialNotebook';
import {
  DATA_TAB_INDEX,
  ELEMENT_DATA_TAB,
  ELEMENT_TAB,
  ELEMENT_TITLE,
  TITLE_INDEX,
  FIRST_TAB_INDEX,
  type MyValue,
  ELEMENT_DATA_TAB_CHILDREN,
} from '@decipad/editor-types';
import { createStructuredCodeLine } from '@decipad/editor-utils';

export interface InitDocumentResult {
  id: string;
  tabId: string;
  name: string;
}

export async function initNewDocument(
  docId: string
): Promise<InitDocumentResult> {
  const doc = new YDoc();
  const persistence = new IndexeddbPersistence(docId, doc);
  const x = doc.getArray<SyncElement>();

  await persistence.whenSynced;

  const firstTabId = nanoid();
  const name = 'Welcome to Decipad!';

  applySlateOps(
    x,
    [
      {
        type: 'insert_node',
        path: [TITLE_INDEX],
        node: {
          type: ELEMENT_TITLE,
          id: nanoid(),
          children: [{ text: name }],
        },
      },
      {
        type: 'insert_node',
        path: [DATA_TAB_INDEX],
        node: {
          type: ELEMENT_DATA_TAB,
          id: nanoid(),
          name: 'Data Tab',
          children: [...getFilterVariables()],
        },
      },
      {
        type: 'insert_node',
        path: [FIRST_TAB_INDEX],
        node: {
          type: ELEMENT_TAB,
          id: firstTabId,
          children: [...getTabContent()],
          name: 'New Tab',
        },
      },
    ],
    slateYjsSymbol
  );

  await persistence.flush();
  doc.destroy();

  return { id: docId, tabId: firstTabId, name };
}

function getTabContent(): MyValue {
  if (isFlagEnabled('POPULATED_NEW_NOTEBOOK')) {
    return starterNotebook;
  }
  return [{ type: 'p', id: nanoid(), children: [{ text: '' }] }];
}

function getFilterVariables() {
  return [
    createStructuredCodeLine({
      varName: 'FilterStartDate',
      code: `date(${new Date().toISOString().split('T')[0]})`,
    }),
    createStructuredCodeLine({
      varName: 'FilterInterval',
      code: `'Month'`,
    }),
    createStructuredCodeLine({
      varName: 'FilterLastPeriod',
      code: `'last-period'`,
    }),
  ].map((node) => ({
    ...node,
    type: ELEMENT_DATA_TAB_CHILDREN, // Make sure this is the correct type for the data tab
  }));
}
