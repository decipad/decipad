import EventEmitter from 'events';
import { Editor } from 'slate';
import { Doc as YDoc } from 'yjs';
import {
  withCursor,
  withYjs,
  SyncElement,
  YjsEditor,
  CursorEditor,
} from 'slate-yjs';
import { WebsocketProvider } from '@decipad/y-websocket';
import { IndexeddbPersistence } from '@decipad/y-indexeddb';
import { fetch } from '@decipad/fetch';

interface Options {
  ws?: boolean;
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
    connected: boolean;
  };

function docSyncEditor(
  editor: Editor & YjsEditor & CursorEditor,
  doc: YDoc,
  store: IndexeddbPersistence,
  ws: WebsocketProvider
): DocSyncEditor {
  const events = new EventEmitter();
  let connected = false;

  store.on('synced', function onStoreSynced() {
    console.log('store synced');
    events.emit('loaded', 'local');
  });
  store.on('saved', function onStoreSaved() {
    events.emit('saved', 'local');
  });

  ws.on('synced', function onWsSynced() {
    console.log('ws synced');
    events.emit('loaded', 'remote');
  });
  ws.on('saved', function onWsSaved() {
    console.log('ws saved');
    events.emit('saved', 'remote');
  });
  ws.on('status', function onWsStatus(event: StatusEvent) {
    console.log('ws status:', event);
    if (event.status === 'connected') {
      connected = true;
      events.emit('connected');
    } else if (event.status === 'disconnected') {
      connected = false;
      events.emit('disconnected');
    }
  });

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
      ws.connect();
    },
    get connected() {
      return connected;
    },
  });
}

export function withDocSync(
  editor: Editor,
  docId: string,
  { ws = true }: Options = {}
): DocSyncEditor {
  const doc = new YDoc();
  const shared = doc.getArray<SyncElement>('content');
  const store = new IndexeddbPersistence(docId, doc);

  const beforeConnect = async (provider: WebsocketProvider) => {
    if ('fetch' in global) {
      provider.protocol = await (
        await fetch(`/api/auth/token?for=pubsub`)
      ).text();
    }
  };

  const wsAddress = `${
    process.env.NEXT_PUBLIC_DECI_WS_URL || 'ws://localhost:3333/ws'
  }?doc=`;

  const wsp = new WebsocketProvider(wsAddress, docId, doc, {
    connect: ws,
    beforeConnect,
  });
  const syncEditor = withCursor(withYjs(editor, shared), wsp.awareness);
  return docSyncEditor(syncEditor, doc, store, wsp);
}
