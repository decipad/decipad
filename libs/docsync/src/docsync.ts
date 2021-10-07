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
import { WebsocketProvider } from '@decipad/y-websocket';
import { IndexeddbPersistence } from '@decipad/y-indexeddb';
import { useMemo } from 'react';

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
  doc: YDoc,
  store: IndexeddbPersistence,
  ws: WebsocketProvider
): DocSyncEditor {
  const events = new EventEmitter();

  store.on('synced', function onStoreSynced() {
    console.log('store synced');
    events.emit('loaded', 'database');
  });
  ws.on('synced', function onWsSynced() {
    console.log('ws synced');
    events.emit('loaded', 'websocket');
  });
  ws.on('status', function onWsStatus(event: StatusEvent) {
    console.log('ws status:', event);
    if (event.status === 'connected') {
      events.emit('connected');
    } else if (event.status === 'disconnected') {
      events.emit('disconnected');
    }
  });

  return Object.assign(editor, {
    onLoaded(cb: OnLoadedCallback) {
      events.on('loaded', cb);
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
  });
}

export function withDocSync(editor: Editor, docId: string): DocSyncEditor {
  const doc = new YDoc();
  const shared = doc.getArray<SyncElement>('content');
  const store = new IndexeddbPersistence(docId, doc);
  const wsAddress = `${
    process.env.NEXT_PUBLIC_DECI_WS_URL || 'ws://localhost:3333/ws'
  }?doc=`;

  const ws = new WebsocketProvider(wsAddress, docId, doc, {
    connect: true,
  });
  const syncEditor = withCursor(withYjs(editor, shared), ws.awareness);
  useCursors(syncEditor);

  return useMemo(() => {
    return docSyncEditor(syncEditor, doc, store, ws);
  }, [docId, editor]);
}
