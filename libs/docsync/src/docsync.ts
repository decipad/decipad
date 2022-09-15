import { fetch } from '@decipad/fetch';
import {
  CursorEditor,
  SyncElement,
  withCursor,
  withYjs,
  YjsEditor,
} from '@decipad/slate-yjs';
import { getDefined } from '@decipad/utils';
import { IndexeddbPersistence } from '@decipad/y-indexeddb';
import {
  TWebSocketProvider,
  createWebsocketProvider,
} from '@decipad/y-websocket';
import EventEmitter from 'events';
import { Awareness } from 'y-protocols/awareness';
import { applyUpdate, Doc as YDoc } from 'yjs';
import { BehaviorSubject } from 'rxjs';
import { MyEditor } from '@decipad/editor-types';
import { dequal } from 'dequal';
import { setSelection } from '@udecode/plate';

const tokenTimeoutMs = 60 * 1000;

interface DocSyncConnectionParams {
  url: string;
  token: string;
}

export interface DocSyncOptions {
  readOnly?: boolean;
  authSecret?: string;
  WebSocketPolyfill?: typeof WebSocket;
  onError?: (event: Error | Event) => void;
  ws?: boolean;
  connect?: boolean;
  connectBc?: boolean;
  connectionParams?: DocSyncConnectionParams;
  initialState?: string;
}

interface StatusEvent {
  status: 'connected' | 'disconnected';
}

export type Source = 'local' | 'remote';

export type OnLoadedCallback = (source: Source) => void;
export type OnSavedCallback = (source: Source) => void;
export type OnConnectedCallback = () => void;
export type OnDisconnectedCallback = () => void;

export type DocSyncEditor = MyEditor &
  YjsEditor &
  CursorEditor & {
    onLoaded: (cb: OnLoadedCallback) => void;
    offLoaded: (cb: OnLoadedCallback) => void;
    onSaved: (cb: OnSavedCallback) => void;
    offSaved: (cb: OnSavedCallback) => void;
    onConnected: (cb: OnConnectedCallback) => void;
    offConnected: (cb: OnConnectedCallback) => void;
    onDisconnected: (cb: OnDisconnectedCallback) => void;
    offDisconnected: (cb: OnDisconnectedCallback) => void;
    destroy: () => void;
    connect: () => void;
    disconnect: () => void;
    hasLocalChanges: () => BehaviorSubject<boolean>;
    isSavedRemotely: () => BehaviorSubject<boolean>;
    removeLocalChanges: () => Promise<void>;
    connected: boolean;
    isDocSyncEnabled: boolean;
  };

interface DocSyncEditorProps<E extends MyEditor> {
  editor: E & YjsEditor & CursorEditor;
  doc: YDoc;
  store?: IndexeddbPersistence;
  ws?: TWebSocketProvider;
}

function docSyncEditor<E extends MyEditor>({
  editor,
  doc,
  store,
  ws,
}: DocSyncEditorProps<E>): E & DocSyncEditor {
  const events = new EventEmitter();
  let isConnected = false;

  if (store) {
    store.on('synced', function onStoreSynced() {
      events.emit('loaded', 'local');
    });
    store.on(
      'saved',
      function onStoreSaved(
        _provider: IndexeddbPersistence,
        isLocal?: boolean
      ) {
        const source: Source = isLocal ? 'local' : 'remote';
        events.emit('saved', source);
      }
    );
    store.once('synced', () => {
      let savedCount = 0;
      events.on('saved', (ev: Source) => {
        savedCount += 1;
        if (savedCount > 1) {
          savedCount = 1;
          if (ev === 'local') {
            hasLocalChanges.next(true);
            isSavedRemotely.next(false);
          }
        }
      });
    });
  }

  if (ws) {
    ws.on('synced', function onWsSynced(synced: boolean) {
      if (synced) {
        events.emit('loaded', 'remote');
      }
    });
    ws.on('saved', function onWsSaved() {
      events.emit('saved', 'remote');
      isSavedRemotely.next(false);
    });
    ws.on('status', function onWsStatus(event: StatusEvent) {
      if (event.status === 'connected') {
        isConnected = true;
        events.emit('connected');
      } else if (event.status === 'disconnected') {
        isConnected = false;
        events.emit('disconnected');
      }
    });
    ws.on('error', (err: Error) => {
      // eslint-disable-next-line no-console
      console.error('Error caught in websocket:', err);
    });
  }

  const hasLocalChanges = new BehaviorSubject<boolean>(false);
  const isSavedRemotely = new BehaviorSubject<boolean>(false);

  const { destroy } = editor;

  const useEditor = Object.assign(editor, {
    onLoaded(cb: OnLoadedCallback) {
      events.on('loaded', cb);
    },
    offLoaded(cb: OnLoadedCallback) {
      events.removeListener('loaded', cb);
    },
    onSaved(cb: OnSavedCallback) {
      events.on('saved', cb);
    },
    offSaved(cb: OnSavedCallback) {
      events.removeListener('saved', cb);
    },
    onConnected(cb: OnLoadedCallback) {
      events.on('connected', cb);
    },
    offConnected(cb: OnLoadedCallback) {
      events.removeListener('connected', cb);
    },
    onDisconnected(cb: OnLoadedCallback) {
      events.on('disconnected', cb);
    },
    offDisconnected(cb: OnLoadedCallback) {
      events.removeListener('disconnected', cb);
    },
    destroy() {
      events.removeAllListeners();
      doc.destroy();
      store?.destroy();
      ws?.destroy();
      destroy();
    },
    connect() {
      ws?.connect();
    },
    disconnect() {
      ws?.disconnect();
    },
    get connected() {
      return isConnected;
    },
    hasLocalChanges() {
      return hasLocalChanges;
    },
    isSavedRemotely() {
      return isSavedRemotely;
    },
    async removeLocalChanges() {
      return store?.remove();
    },
    isDocSyncEnabled: true,
  });

  const onLoaded = (source: 'local' | 'remote') => {
    if (!ws || source === 'remote') {
      useEditor.offLoaded(onLoaded);
    }
  };

  useEditor.onLoaded(onLoaded);

  return useEditor;
}

async function fetchToken(): Promise<string> {
  const resp = await fetch(`/api/auth/token?for=pubsub`);
  if (!resp?.ok) {
    throw new Error(
      `Error fetching token: response code was ${resp.status}: ${
        resp.statusText
      }. response was ${(await resp?.text()) || JSON.stringify(resp)}`
    );
  }
  return resp?.text();
}

async function wsAddress(docId: string): Promise<string> {
  return `${await (await fetch('/api/ws'))?.text()}?doc=${docId}`;
}

interface MaybeApplyUpdateProps {
  initialState: string;
  editor: MyEditor;
  doc: YDoc;
  wsp?: TWebSocketProvider;
}

// We must test whether the editor needs an update before we apply it
const maybeApplyUpdate = ({
  initialState,
  editor,
  doc,
  wsp,
}: MaybeApplyUpdateProps): boolean => {
  const update = Buffer.from(initialState, 'base64');

  const subject = new YDoc();
  const subjectChildren = doc.getArray<SyncElement>();

  applyUpdate(subject, update, wsp);
  if (
    !editor.children.length ||
    !dequal(subjectChildren.toJSON(), editor.children)
  ) {
    applyUpdate(doc, update, wsp);
    return true;
  }
  return false;
};

export function createDocSyncEditor(
  editor: MyEditor,
  docId: string,
  options: DocSyncOptions = {}
): DocSyncEditor {
  const {
    readOnly = false,
    authSecret,
    onError,
    ws = true,
    connect = ws,
    connectBc = true,
    WebSocketPolyfill,
    connectionParams,
    initialState,
  } = options;

  const doc = new YDoc();
  const store = new IndexeddbPersistence(docId, doc);
  const initialTokenTime = Date.now();

  const isInitialTokenStale = () =>
    Date.now() - initialTokenTime > tokenTimeoutMs;

  const getToken = () =>
    isInitialTokenStale() ? undefined : connectionParams?.url;

  const beforeConnect = async (provider: TWebSocketProvider) => {
    try {
      provider.serverUrl = getToken() || (await wsAddress(docId));
      provider.protocol =
        authSecret || connectionParams?.token || (await fetchToken());
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
  };

  const shouldConnectImmediately = connect && !initialState;

  let wsp: TWebSocketProvider | undefined;
  let awareness: Awareness | undefined;
  if (ws) {
    wsp = createWebsocketProvider(doc, {
      WebSocketPolyfill,
      readOnly,
      connect: shouldConnectImmediately,
      beforeConnect,
      connectBc,
      resyncInterval: 60000,
      onError,
    });
    awareness = wsp.awareness;
  } else {
    awareness = new Awareness(doc);
  }

  // Yjs editor
  const shared = doc.getArray<SyncElement>();
  const yjsEditor = withYjs(editor, shared);

  yjsEditor.synchronizeValue();

  // Cursor editor
  const cursorEditor = withCursor(yjsEditor, getDefined(awareness));

  // Sync editor
  const syncEditor = docSyncEditor({
    editor: cursorEditor,
    doc,
    store,
    ws: wsp,
  });
  let destroyed = false;
  syncEditor.destroy = () => {
    destroyed = true;
    store?.destroy();
    wsp?.destroy();
  };

  syncEditor.isDocSyncEnabled = true;

  if (initialState) {
    const { selection } = editor;
    store.once('synced', () => {
      yjsEditor.synchronizeValue();
      try {
        if (!destroyed) {
          if (maybeApplyUpdate({ initialState, editor, doc, wsp })) {
            yjsEditor.synchronizeValue();
          }

          if (selection) {
            setSelection(editor, selection);
          }
          wsp?.emit('synced', [true]);
          wsp?.connect();
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('error applying update for initial state:', err);
      }
    });
  }

  return syncEditor;
}
