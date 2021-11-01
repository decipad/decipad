/* eslint-disable @typescript-eslint/no-var-requires */
import { Doc as YDoc } from 'yjs';
import { Awareness as AwarenessType } from 'y-protocols/awareness';
import { getDefined, noop } from '@decipad/utils';
import { messageAwareness, messageSync, BroadcastFunction } from './shared';

const awarenessProtocol = require('y-protocols/dist/awareness.cjs');
const syncProtocol = require('y-protocols/dist/sync.cjs');

const { Awareness } = awarenessProtocol;
const encoding = require('lib0/dist/encoding.cjs');

interface AwarenessChangeEvent {
  added: number[];
  updated: number[];
  removed: number[];
}

export class WSSharedDoc extends YDoc {
  name: string;
  // Maps from conn to set of controlled user ids. Delete all user ids from awareness when this conn is closed
  conns: Map<string, Set<number>>;
  awareness: AwarenessType;
  broadcast: BroadcastFunction | undefined;
  pending: Promise<void> = Promise.resolve();

  constructor(name: string, myConn: string, broadcast?: BroadcastFunction) {
    super();
    this.name = name;
    this.conns = new Map();
    this.awareness = new Awareness(this);
    this.awareness.setLocalState(null);
    this.broadcast = broadcast;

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
          getDefined(connControlledIDs).add(clientId);
        }
        for (const clientId of removed) {
          getDefined(connControlledIDs).delete(clientId);
        }
      }

      if (this.broadcast) {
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
        this.queuePending(this.broadcast(myConn, name, buff));
      }
    };
    this.awareness.on('update', awarenessChangeHandler);

    const docUpdateHandler = (update: Uint8Array) => {
      if (this.broadcast) {
        console.log('will broadcast update');
        const encoder = encoding.createEncoder();
        encoding.writeVarUint(encoder, messageSync);
        syncProtocol.writeUpdate(encoder, update);
        const message = encoding.toUint8Array(encoder);
        this.queuePending(this.broadcast(myConn, name, message));
      }
    };

    this.on('update', docUpdateHandler);
  }

  async flush() {
    await this.pending;
  }

  queuePending(p: Promise<unknown>): void {
    this.pending = Promise.all([this.pending, p]).then(noop);
  }
}
