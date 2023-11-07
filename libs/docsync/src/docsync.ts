import { Session } from 'next-auth';
import { Awareness } from 'y-protocols/awareness';
import { applyUpdate, Doc as YDoc } from 'yjs';
import * as Y from 'yjs';
import stringify from 'json-stringify-safe';
import { fetch } from '@decipad/fetch';
import * as idb from 'lib0/indexeddb';
import {
  applySlateOps,
  SyncElement,
  toSlateDoc,
  withCursor,
  withYjs,
} from '@decipad/slate-yjs';
import { IndexeddbPersistence } from '@decipad/y-indexeddb';
import { EditorController } from '@decipad/notebook-tabs';
import {
  TWebSocketProvider,
  createWebsocketProvider,
} from '@decipad/y-websocket';
import { supports } from '@decipad/support';
import { docSyncEditor } from './docSyncEditor';
import { setupUndo } from './setupUndo';
import { nanoid } from 'nanoid';
import {
  ELEMENT_PARAGRAPH,
  ELEMENT_TAB,
  ELEMENT_TITLE,
} from '@decipad/editor-types';

const tokenTimeoutMs = 60 * 1000;

export const slateYjsSymbol = Symbol('slate-yjs');

export function getInitialNotebookState() {
  const ydoc = new YDoc();
  const x = ydoc.getArray<SyncElement>();

  applySlateOps(
    x,
    [
      {
        type: 'insert_node',
        path: [0],
        node: {
          type: ELEMENT_TITLE,
          id: nanoid(),
          children: [{ text: 'Welcome to Decipad!' }],
        },
      },
      {
        type: 'insert_node',
        path: [1],
        node: {
          type: ELEMENT_TAB,
          id: nanoid(),
          children: [
            {
              type: ELEMENT_PARAGRAPH,
              id: nanoid(),
              children: [{ text: 'from tony' }],
            },
          ],
        },
      },
    ],
    slateYjsSymbol
  );

  return Buffer.from(Y.encodeStateAsUpdate(ydoc));
}

export async function InitNewDocument(docId: string): Promise<void> {
  const initialState = getInitialNotebookState();

  const db = await idb.openDB(docId, (myDb) =>
    idb.createStores(myDb, [['updates', { autoIncrement: true }]])
  );

  const [updatesStore] = idb.transact(db, ['updates'], 'readwrite');

  await idb.addAutoKey(updatesStore, initialState);
}

declare global {
  interface Window {
    yjsToJson: (text: string) => void;
  }
}

// A few helper functions to help customer support recover notebooks.
if (
  typeof window !== 'undefined' &&
  window.location.host === 'dev.decipad.com'
) {
  window.yjsToJson = (text: string) => {
    const data = Buffer.from(text, 'base64');
    const yjsDoc = new YDoc();
    applyUpdate(yjsDoc, data);
    return { children: toSlateDoc(yjsDoc.getArray()) };
  };
}

interface DocSyncConnectionParams {
  url: string;
  token: string;
}

export interface DocSyncOptions {
  controller: EditorController;
  readOnly?: boolean;
  authSecret?: string;
  WebSocketPolyfill?: typeof WebSocket;
  onError?: (event: Error | Event) => void;
  ws?: boolean;
  connect?: boolean;
  connectionParams?: DocSyncConnectionParams;
  initialState?: string;
  protocolVersion: number;
}

async function fetchToken(): Promise<string> {
  const resp = await fetch(`/api/auth/token?for=pubsub`);
  if (!resp?.ok) {
    throw new Error(
      `Error fetching token: response code was ${resp.status}: ${
        resp.statusText
      }. response was ${(await resp?.text()) || stringify(resp)}`
    );
  }
  return resp?.text();
}

async function wsAddress(docId: string): Promise<string> {
  return `${await (await fetch('/api/ws'))?.text()}?doc=${encodeURIComponent(
    docId
  )}&protocol=2`;
}

export function createDocSyncEditor(
  docId: string,
  {
    controller,
    readOnly = false,
    authSecret,
    onError,
    ws = true,
    connect = ws,
    WebSocketPolyfill,
    connectionParams,
    initialState,
    protocolVersion,
  }: DocSyncOptions,
  getSession: () => Session | undefined = () => undefined
) {
  const doc = new YDoc();
  const store = new IndexeddbPersistence(docId, doc, { readOnly });
  const initialTokenTime = Date.now();

  const isInitialTokenStale = () =>
    Date.now() - initialTokenTime > tokenTimeoutMs;

  const getToken = () =>
    isInitialTokenStale() ? undefined : connectionParams?.token;

  const beforeConnect = async (provider: TWebSocketProvider) => {
    try {
      provider.serverUrl = connectionParams?.url
        ? `${connectionParams.url}`
        : await wsAddress(docId);
      provider.protocol = authSecret || getToken() || (await fetchToken());
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
  };

  let wsp: TWebSocketProvider | undefined;
  let awareness: Awareness | undefined;

  const startWebsocket =
    ws && supports('websockets') && (!readOnly || initialState == null);
  if (startWebsocket) {
    wsp = createWebsocketProvider(doc, {
      WebSocketPolyfill,
      readOnly,
      connect: false,
      beforeConnect,
      resyncInterval: 60000,
      onError,
      protocolVersion,
    });
    awareness = wsp.awareness;
  } else {
    awareness = new Awareness(doc);
  }

  // Yjs editor
  const shared = doc.getArray<SyncElement>();
  const yjsEditor = withYjs(controller, shared);

  let destroyed = false;
  let synced = false;

  const onceSynced = () => {
    if (synced || !connect || destroyed) {
      return;
    }
    synced = true;
    if (initialState != null) {
      try {
        const update = Buffer.from(initialState, 'base64');
        applyUpdate(doc, update);

        controller.Loaded();
        syncEditor.setLoadedRemotely();
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Error applying initial update', err);
      }
    }
    wsp?.connect();
  };

  store.once('synced', onceSynced);

  // Cursor editor
  const cursorEditor = withCursor(yjsEditor, awareness, getSession);

  // Sync editor
  let syncEditor = docSyncEditor(cursorEditor, doc, store, wsp);
  const { destroy } = syncEditor;
  syncEditor.destroy = () => {
    destroyed = true;
    store.destroy();
    wsp?.destroy();
    destroy.call(syncEditor);
  };

  syncEditor.isDocSyncEnabled = true;

  let loadedLocally = false;
  let loadedRemotely = false;

  const onLoaded = (source: 'remote' | 'local') => {
    if (source === 'remote') {
      syncEditor.isLoadedRemotely = true;
      loadedRemotely = true;
    }
    if (source === 'local') {
      syncEditor.isLoadedLocally = true;
      loadedLocally = true;
    }
    if (loadedRemotely && loadedLocally) {
      syncEditor.offLoaded(onLoaded);
    }
  };
  syncEditor.onLoaded(onLoaded);

  syncEditor = setupUndo(syncEditor);

  syncEditor.isReadOnly = readOnly;

  return syncEditor;
}
