import EventEmitter from 'events';
import { Editor } from 'slate';
import { Doc as YDoc } from 'yjs';
import { withCursor, withYjs, SyncElement, useCursors } from 'slate-yjs';
import { WebsocketProvider } from 'y-websocket';
import { IndexeddbPersistence } from 'y-indexeddb';

interface StatusEvent {
  status: 'connected' | 'disconnected';
}

export function withDocSync(docId: string, editor: Editor): DocSync {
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

  return new DocSync(syncEditor, store, ws);
}

export class DocSync extends EventEmitter {
  private store: IndexeddbPersistence;
  private ws: WebsocketProvider;
  public editor: Editor;

  constructor(
    editor: Editor,
    store: IndexeddbPersistence,
    ws: WebsocketProvider
  ) {
    super();
    this.editor = editor;
    this.store = store;
    this.store.on('sync', () => this.emit('loaded', 'database'));
    this.ws = ws;
    this.ws.on('sync', () => this.emit('loaded', 'websocket'));
    this.ws.on('status', (event: StatusEvent) => {
      if (event.status === 'connected') {
        this.emit('connected');
      } else if (event.status === 'disconnected') {
        this.emit('disconnected');
      }
    });
  }

  destroy() {
    this.ws.disconnect();
  }
}
