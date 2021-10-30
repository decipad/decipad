import { Buffer } from 'buffer';
import { WebSocket } from 'mock-socket';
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

function encodeMessage(message: Uint8Array): string {
  const retMessage = Buffer.from(message).toString('base64');
  return retMessage;
}

async function getDocument(
  room: string,
  connId: string,
  broadcast: BroadcastFunction
): Promise<WSSharedDoc> {
  await timeout(randomTimeout());
  const doc = new WSSharedDoc(room, connId, broadcast);
  const docBytes = store.get(room);
  if (docBytes) {
    applyUpdate(doc, docBytes);
  }

  return doc;
}

async function saveDocument(room: string, doc: WSSharedDoc): Promise<void> {
  await timeout(randomTimeout());
  const docBytesBefore = store.get(room);
  if (docBytesBefore) {
    applyUpdate(doc, docBytesBefore);
  }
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
    await timeout(randomTimeout());
    strictEqual(room, roomId);
    for (const [conn, socket] of connections) {
      if (fromConn !== conn) {
        socket.send(encodeMessage(message));
      }
    }
  }

  return async function socketHandler(socket: WebSocket) {
    socket.binaryType = 'arraybuffer';
    const conn = nanoid();
    connections.set(conn, socket);

    function getRoomDocument(): Promise<WSSharedDoc> {
      return getDocument(room, conn, broadcast);
    }

    const send = async (to: string, message: Uint8Array) => {
      const targetSocket = connections.get(to);
      if (targetSocket) {
        await timeout(randomTimeout());
        targetSocket.send(encodeMessage(message));
      }
    };

    socket.on('message', async (data) => {
      if (data instanceof Blob) {
        throw new TypeError('do not support blobs as data');
      }
      const doc = await getRoomDocument();
      const message =
        typeof data === 'string'
          ? Buffer.from(data, 'base64')
          : Buffer.from(data as ArrayBuffer);
      onMessage(conn, doc, message, send);
      await doc.flush();
      await saveDocument(room, doc);
    });

    socket.on('close', async () => {
      store.delete(conn);
      const doc = await getRoomDocument();
      onDisconnect(conn, doc);
      await doc.flush();
      await saveDocument(room, doc);
    });

    const doc = await getDocument(room, conn, broadcast);
    onConnect(conn, doc, send);
    await doc.flush();
    await saveDocument(room, doc);
  };
}
