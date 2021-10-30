/* eslint-disable @typescript-eslint/no-var-requires */
import { messageSync, messageAwareness, SendFunction } from './shared';
import { WSSharedDoc } from './shared-doc';

const encoding = require('lib0/dist/encoding.cjs');
const decoding = require('lib0/dist/decoding.cjs');
const syncProtocol = require('y-protocols/dist/sync.cjs');
const awarenessProtocol = require('y-protocols/dist/awareness.cjs');

export function onConnect(conn: string, doc: WSSharedDoc, send: SendFunction) {
  // send sync step 1
  {
    doc.conns.set(conn, new Set());
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, messageSync);
    syncProtocol.writeSyncStep1(encoder, doc);
    send(conn, encoding.toUint8Array(encoder));
  }

  // send awareness state to peer
  {
    const awarenessStates = doc.awareness.getStates();
    if (awarenessStates.size > 0) {
      const encoder = encoding.createEncoder();
      encoding.writeVarUint(encoder, messageAwareness);
      encoding.writeVarUint8Array(
        encoder,
        awarenessProtocol.encodeAwarenessUpdate(
          doc.awareness,
          Array.from(awarenessStates.keys())
        )
      );
      send(conn, encoding.toUint8Array(encoder));
    }
  }
}

export async function onMessage(
  conn: string,
  doc: WSSharedDoc,
  message: Uint8Array,
  send: SendFunction
): Promise<void> {
  console.log('got message:', message);
  const encoder = encoding.createEncoder();
  const decoder = decoding.createDecoder(message);
  const messageType = decoding.readVarUint(decoder);
  switch (messageType) {
    case messageSync:
      encoding.writeVarUint(encoder, messageSync);
      syncProtocol.readSyncMessage(decoder, encoder, doc, null);
      if (encoding.length(encoder) > 1) {
        await send(conn, encoding.toUint8Array(encoder));
      }
      break;
    case messageAwareness: {
      awarenessProtocol.applyAwarenessUpdate(
        doc.awareness,
        decoding.readVarUint8Array(decoder),
        conn
      );
      break;
    }
  }

  console.log('SERVER ONMESSAGE: NOW DOC IS %j', doc.getArray('children'));

  await doc.flush();
}

export function onDisconnect(conn: string, doc: WSSharedDoc) {
  if (doc.conns.has(conn)) {
    const controlledIds: Set<number> = doc.conns.get(conn) || new Set();
    doc.conns.delete(conn);
    awarenessProtocol.removeAwarenessStates(
      doc.awareness,
      Array.from(controlledIds),
      conn
    );
  }
}
