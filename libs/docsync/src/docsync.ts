import { Session } from 'next-auth';
import { Awareness } from 'y-protocols/awareness';
import { applyUpdate, Doc as YDoc } from 'yjs';
import stringify from 'json-stringify-safe';
import { fetch } from '@decipad/fetch';
import { SyncElement, withCursor, withYjs } from '@decipad/slate-yjs';
import { IndexeddbPersistence } from '@decipad/y-indexeddb';
import {
  TWebSocketProvider,
  createWebsocketProvider,
} from '@decipad/y-websocket';
import { MyEditor } from '@decipad/editor-types';
import { supports } from '@decipad/support';
import { PlateEditor } from '@udecode/plate';
import { docSyncEditor } from './docSyncEditor';
import { ensureInitialDocument } from './utils/ensureInitialDocument';
import { setupUndo } from './setupUndo';
import { asLocalEditor } from './asLocalEditor';

const tokenTimeoutMs = 60 * 1000;

interface DocSyncConnectionParams {
  url: string;
  token: string;
}

export interface DocSyncOptions {
  editor: MyEditor;
  readOnly?: boolean;
  // To show an older version of the notebook
  snapshotId?: string;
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
    editor,
    readOnly = false,
    authSecret,
    snapshotId,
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
  (editor as PlateEditor).children = [];
  const doc = new YDoc();
  const store = supports('indexeddb')
    ? new IndexeddbPersistence(docId, doc, { readOnly, snapshotId })
    : undefined;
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
    ws &&
    supports('websockets') &&
    (!readOnly || initialState == null) &&
    !snapshotId;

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
  const yjsEditor = withYjs(editor as MyEditor, shared);

  yjsEditor.synchronizeValue();

  let destroyed = false;
  let synced = false;

  const onceSynced = () => {
    if (synced) {
      return;
    }
    synced = true;
    if (connect && !destroyed) {
      if (initialState != null) {
        try {
          const update = Buffer.from(initialState, 'base64');
          applyUpdate(doc, update);
          setTimeout(() => {
            if (!destroyed) {
              syncEditor.setLoadedRemotely();
            }
          }, 0);
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('Error applying initial update', err);
        }
      }
      wsp?.connect();
    }
  };

  if (store) {
    store.once('synced', onceSynced);
  } else {
    setTimeout(() => {
      if (!destroyed) {
        onceSynced();
      }
    }, 0);
  }

  // Cursor editor
  const cursorEditor = withCursor(yjsEditor, awareness, getSession);

  const { normalizeNode } = cursorEditor;
  cursorEditor.normalizeNode = (entry) =>
    asLocalEditor(cursorEditor, () => normalizeNode(entry));

  // Sync editor
  let syncEditor = docSyncEditor(cursorEditor, doc, store, wsp);
  const { destroy } = syncEditor;
  syncEditor.destroy = () => {
    destroyed = true;
    store?.destroy();
    wsp?.destroy();
    destroy.call(syncEditor);
  };

  syncEditor.isDocSyncEnabled = true;

  let loadedLocally = false;
  let loadedRemotely = false;

  const onLoaded = (source: 'remote' | 'local') => {
    if (
      !readOnly &&
      !destroyed &&
      !loadedRemotely &&
      (!ws || source === 'remote')
    ) {
      ensureInitialDocument(editor);
    }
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
