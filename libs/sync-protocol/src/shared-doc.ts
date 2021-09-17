import { Doc as YDoc } from 'yjs';
import { messageAwareness, BroadcastFunction } from './shared';
const awarenessProtocol = require('y-protocols/dist/awareness.cjs');
const encoding = require('lib0/dist/encoding.cjs');

interface AwarenessChangeEvent {
  added: number[];
  updated: number[];
  removed: number[];
}

export class WSSharedDoc extends YDoc {
  name: string;
  // Maps from conn to set of controlled user ids. Delete all user ids from awareness when this conn is closed
  conns: Map<Object, Set<number>>;
  awareness: awarenessProtocol.Awareness;
  _broadcast: BroadcastFunction | undefined;
  constructor(name: string, myConn: string, broadcast?: BroadcastFunction) {
    super();
    this.name = name;
    this.conns = new Map();
    this.awareness = new awarenessProtocol.Awareness(this);
    this.awareness.setLocalState(null);
    this._broadcast = broadcast;

    const awarenessChangeHandler = (
      { added, updated, removed }: AwarenessChangeEvent,
      c: string | null
    ) => {
      const changedClients = added.concat(updated, removed);
      if (c) {
        if (!this.conns.has(c)) {
          this.conns.set(c, new Set());
        }
        const connControlledIDs = this.conns.get(c);
        for (const clientId of added) {
          connControlledIDs!.add(clientId);
        }
        for (const clientId of removed) {
          connControlledIDs!.delete(clientId);
        }
      }

      if (this._broadcast) {
        // broadcast awareness update
        const encoder = encoding.createEncoder();
        encoding.writeVarUint(encoder, messageAwareness);
        encoding.writeVarUint8Array(
          encoder,
          awarenessProtocol.encodeAwarenessUpdate(
            this.awareness,
            changedClients
          )
        );
        const buff = encoding.toUint8Array(encoder);
        this._broadcast(myConn, name, buff);
      }
    };
    this.awareness.on('update', awarenessChangeHandler);
  }

  set broadcast(broadcast: BroadcastFunction) {
    this._broadcast = broadcast;
  }
}
