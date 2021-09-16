import { Doc as YDoc } from 'yjs';
import { messageAwareness, SendFunction } from './shared';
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
  _broadcast: SendFunction | undefined;
  constructor(name: string, broadcast?: SendFunction) {
    super();
    this.name = name;
    this.conns = new Map();
    this.awareness = new awarenessProtocol.Awareness(this);
    this.awareness.setLocalState(null);
    this._broadcast = broadcast;

    const awarenessChangeHandler = (
      { added, updated, removed }: AwarenessChangeEvent,
      conn: string
    ) => {
      console.log('awarenessChangeHandler', conn);
      const changedClients = added.concat(updated, removed);
      if (conn !== null) {
        const connControlledIDs = this.conns.get(conn);
        console.log('A', connControlledIDs);
        if (connControlledIDs !== undefined) {
          console.log('B');
          added.forEach((clientID) => {
            connControlledIDs.add(clientID);
          });
          removed.forEach((clientID) => {
            connControlledIDs.delete(clientID);
          });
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
        this._broadcast(this.name, buff);
      }
    };
    this.awareness.on('update', awarenessChangeHandler);
  }

  set broadcast(broadcast: SendFunction) {
    this._broadcast = broadcast;
  }
}
