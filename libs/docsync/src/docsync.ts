import EventEmitter from 'events';
import { Editor } from 'slate';
import { Doc as YDoc } from 'yjs';
import {
  withCursor,
  withYjs,
  SyncElement,
  useCursors,
  YjsEditor,
  CursorEditor,
} from 'slate-yjs';
import { WebsocketProvider } from 'y-websocket';
import { IndexeddbPersistence } from 'y-indexeddb';

interface StatusEvent {
  status: 'connected' | 'disconnected';
}

type LoadedSource = 'database' | 'websocket';

type OnLoadedCallback = (source: LoadedSource) => void;
type OnConnectedCallback = () => void;
type OnDisconnectedCallback = () => void;

export type DocSyncEditor = Editor &
  YjsEditor &
  CursorEditor & {
    onLoaded: (cb: OnLoadedCallback) => void;
    onConnected: (cb: OnConnectedCallback) => void;
    onDisconnected: (cb: OnDisconnectedCallback) => void;
    destroy: () => void;
  };

function docSyncEditor(
  editor: Editor & YjsEditor & CursorEditor,
  store: IndexeddbPersistence,
  ws: WebsocketProvider
): DocSyncEditor {
  const events = new EventEmitter();

  store.on('sync', () => events.emit('loaded', 'database'));
  ws.on('sync', () => events.emit('loaded', 'websocket'));
  ws.on('status', (event: StatusEvent) => {
    if (event.status === 'connected') {
      events.emit('connected');
    } else if (event.status === 'disconnected') {
      events.emit('disconnected');
    }
  });

  return Object.assign(editor, {
    onLoaded: (cb: OnLoadedCallback) => {
      events.on('loaded', cb);
    },
    onConnected: (cb: OnLoadedCallback) => {
      events.on('connected', cb);
    },
    onDisconnected: (cb: OnLoadedCallback) => {
      events.on('disconnected', cb);
    },
    destroy: () => {
      ws.destroy();
      store.destroy();
    },
  });
}

export function withDocSync(editor: Editor, docId: string): DocSyncEditor {
  const doc = new YDoc();
  const wsAddress =
    process.env.NEXT_PUBLIC_DECI_WS_URL || 'ws://localhost:3333/ws';
  const room = docId;
  const ws = new WebsocketProvider(wsAddress, room, doc, {
    connect: false,
  });
  const store = new IndexeddbPersistence(docId, doc);
  const shared = doc.getArray<SyncElement>('content');
  const syncEditor = withCursor(withYjs(editor, shared), ws.awareness);
  useCursors(syncEditor);

  return docSyncEditor(syncEditor, store, ws);
}
