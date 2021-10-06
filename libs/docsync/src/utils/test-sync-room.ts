import { act } from 'react-dom/test-utils';
import { nanoid } from 'nanoid';
import { strictEqual } from 'assert';
import { applyUpdate, encodeStateAsUpdate } from 'yjs';
import { timeout } from '@decipad/utils';
import {
  onConnect,
  onMessage,
  onDisconnect,
  WSSharedDoc,
  BroadcastFunction,
} from '@decipad/sync-protocol';

const maxTimeout = 200;

const store = new Map<string, Uint8Array>();

function randomTimeout(): number {
  return Math.floor(Math.random() * maxTimeout);
}

async function getDocument(
  room: string,
  connId: string,
  broadcast: BroadcastFunction
): Promise<WSSharedDoc> {
  await timeout(randomTimeout());
  const docBytes = store.get(room);
  const doc = new WSSharedDoc(room, connId, broadcast);
  if (docBytes) {
    applyUpdate(doc, docBytes);
  }

  return doc;
}

async function saveDocument(room: string, doc: WSSharedDoc): Promise<void> {
  await timeout(randomTimeout());
  const docBytes = encodeStateAsUpdate(doc);
  store.set(room, docBytes);
}

export function testSyncRoom(room: string) {
  const connections = new Map<string, WebSocket>();

  async function broadcast(
    fromConn: string,
    roomId: string,
    message: Uint8Array
  ): Promise<void> {
    console.log('broadcast');
    await timeout(randomTimeout());
    strictEqual(room, roomId);
    for (const [conn, socket] of connections) {
      if (fromConn !== conn) {
        act(() => socket.send(message));
      }
    }
  }

  return async function socketHandler(socket: WebSocket) {
    console.log('socketHandler');
    const conn = nanoid();
    connections.set(conn, socket);

    const getRoomDocument = async (): Promise<WSSharedDoc> => {
      return getDocument(room, conn, broadcast);
    };

    const send = async (to: string, message: Uint8Array) => {
      console.log('send to', to);
      const targetSocket = connections.get(to);
      if (targetSocket) {
        await timeout(randomTimeout());
        act(() => targetSocket.send(message));
      }
    };

    onConnect(conn, await getDocument(room, conn, broadcast), send);
    socket.onmessage = async (event: MessageEvent) => {
      const doc = await getRoomDocument();
      onMessage(conn, doc, event.data, send);
      await saveDocument(room, doc);
    };

    socket.onclose = async () => {
      store.delete(conn);
      onDisconnect(conn, await getRoomDocument());
    };
  };
}
