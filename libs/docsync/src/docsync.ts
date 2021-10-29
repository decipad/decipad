import EventEmitter from 'events';
import { Editor } from 'slate';
import { Doc as YDoc } from 'yjs';
import {
  withCursor,
  withYjs,
  SyncElement,
  YjsEditor,
  CursorEditor,
} from '@decipad/slate-yjs';
import { Awareness } from 'y-protocols/awareness';
import { WebsocketProvider } from '@decipad/y-websocket';
import { IndexeddbPersistence } from '@decipad/y-indexeddb';
import { fetch } from '@decipad/fetch';
import { getDefined } from '@decipad/utils';

interface Options {
  WebSocketPolyfill?: typeof WebSocket;
  ws?: boolean;
  connect?: boolean;
}

interface StatusEvent {
  status: 'connected' | 'disconnected';
}

type Source = 'local' | 'remote';

type OnLoadedCallback = (source: Source) => void;
type OnSavedCallback = (source: Source) => void;
type OnConnectedCallback = () => void;
type OnDisconnectedCallback = () => void;

export type DocSyncEditor = Editor &
  YjsEditor &
  CursorEditor & {
    onLoaded: (cb: OnLoadedCallback) => void;
    onSaved: (cb: OnSavedCallback) => void;
    onConnected: (cb: OnConnectedCallback) => void;
    onDisconnected: (cb: OnDisconnectedCallback) => void;
    destroy: () => void;
    connect: () => void;
    disconnect: () => void;
    connected: boolean;
  };

function docSyncEditor(
  editor: Editor & YjsEditor & CursorEditor,
  doc: YDoc,
  store: IndexeddbPersistence,
  ws?: WebsocketProvider
): DocSyncEditor {
  const events = new EventEmitter();
  let isConnected = false;

  store.on('synced', function onStoreSynced() {
    events.emit('loaded', 'local');
  });
  store.on('saved', function onStoreSaved() {
    events.emit('saved', 'local');
  });

  if (ws) {
    ws.on('synced', function onWsSynced() {
      events.emit('loaded', 'remote');
    });
    ws.on('saved', function onWsSaved() {
      events.emit('saved', 'remote');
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
  }

  return Object.assign(editor, {
    onLoaded(cb: OnLoadedCallback) {
      events.on('loaded', cb);
    },
    onSaved(cb: OnSavedCallback) {
      events.on('saved', cb);
    },
    onConnected(cb: OnLoadedCallback) {
      events.on('connected', cb);
    },
    onDisconnected(cb: OnLoadedCallback) {
      events.on('disconnected', cb);
    },
    destroy() {
      events.removeAllListeners();
      doc.destroy();
    },
    connect() {
      getDefined(ws, 'no provider').connect();
    },
    disconnect() {
      getDefined(ws, 'no provider').disconnect();
    },
    get connected() {
      return isConnected;
    },
  });
}

export function withDocSync(
  editor: Editor,
  docId: string,
  options: Options = {}
): DocSyncEditor {
  const { ws = true, connect = ws, WebSocketPolyfill } = options;
  const doc = new YDoc();
  const shared = doc.getArray<SyncElement>('content');
  const store = new IndexeddbPersistence(docId, doc);

  const beforeConnect = async (provider: WebsocketProvider) => {
    const resp = await fetch(`/api/auth/token?for=pubsub`);
    if (!resp.ok) {
      throw new Error(`Error fetching token: ${await resp.text()}`);
    }
    provider.protocol = await resp.text();
  };

  let wsp: WebsocketProvider | undefined;
  let awareness: Awareness | undefined;
  if (ws) {
    const wsAddress = `${
      process.env.NEXT_PUBLIC_DECI_WS_URL || 'ws://localhost:3333/ws'
    }?doc=${docId}`;

    wsp = new WebsocketProvider(wsAddress, doc, {
      WebSocketPolyfill,
      connect,
      beforeConnect,
      connectBc: false, // do not connect to BC because <buggy>
    });
    awareness = wsp.awareness;
  } else {
    awareness = new Awareness(doc);
  }
  const syncEditor = withCursor(withYjs(editor, shared), getDefined(awareness));
  return docSyncEditor(syncEditor, doc, store, wsp);
}
