import waitForExpect from 'wait-for-expect';
import { getDefined } from '@decipad/utils';
import { onConnect, onMessage, onDisconnect, WSSharedDoc } from '.';
import { SendFunction, BroadcastFunction } from './shared';
import { Replica } from './test-utils';

describe('sync awareness protocol', () => {
  let doc: WSSharedDoc | undefined;
  let replicas: Record<string, Replica> | undefined;
  let broadcast: BroadcastFunction | undefined;
  let send: SendFunction | undefined;
  beforeAll(() => {
    replicas = {
      replica1: new Replica('replica1', 'docname'),
      replica2: new Replica('replica2', 'docname'),
      replica3: new Replica('replica3', 'docname'),
    };

    send = async (replicaName: string, message: Uint8Array) => {
      const replica = getDefined(
        getDefined(replicas)[replicaName as keyof typeof replicas],
        `no replica named ${replicaName}`
      );
      onMessage(replicaName, replica.doc, message, getDefined(send));
    };

    broadcast = async (from: string, name: string, message: Uint8Array) => {
      expect(name).toBe('docname');
      for (const replicaName of Object.keys(getDefined(replicas))) {
        getDefined(send)(replicaName, message);
      }
      // update central replica
      onMessage(from, getDefined(doc), message, getDefined(send));
    };

    doc = new WSSharedDoc('docname', 'local', broadcast);
  });

  it('changes awareness on connect', (done) => {
    let updateCount = 0;

    doc?.awareness.on('update', function onAwarenessUpdate() {
      updateCount += 1;
      if (updateCount === 3) {
        const states = new Set(doc?.awareness.getStates().values());
        expect(states).toMatchObject(
          new Set([
            {
              email: 'email replica1',
              name: 'fake user replica1',
            },
            {
              email: 'email replica2',
              name: 'fake user replica2',
            },
            {
              email: 'email replica3',
              name: 'fake user replica3',
            },
          ])
        );
        doc?.awareness.off('update', onAwarenessUpdate);
        done();
      }
    });

    // set the broadcast channel
    for (const replica of Object.values(getDefined(replicas))) {
      replica.broadcast = getDefined(broadcast);
    }

    onConnect('replica1', getDefined(doc), getDefined(send));
    onConnect('replica2', getDefined(doc), getDefined(send));
    onConnect('replica3', getDefined(doc), getDefined(send));

    for (const replica of Object.values(getDefined(replicas))) {
      replica.setLocalState({
        name: `fake user ${replica.id}`,
        email: `email ${replica.id}`,
      });
    }
  });

  it('changes awareness on user change', (done) => {
    let updateCount = 0;

    doc?.awareness.on('update', function onAwarenessUpdate() {
      updateCount += 1;
      if (updateCount === 3) {
        const states = new Set(doc?.awareness.getStates().values());
        expect(states).toMatchObject(
          new Set([
            {
              email: 'different email replica1',
              name: 'different fake user replica1',
            },
            {
              email: 'different email replica2',
              name: 'different fake user replica2',
            },
            {
              email: 'different email replica3',
              name: 'different fake user replica3',
            },
          ])
        );
        doc?.awareness.off('update', onAwarenessUpdate);
        done();
      }
    });

    for (const replica of Object.values(getDefined(replicas))) {
      replica.setLocalState({
        name: `different fake user ${replica.id}`,
        email: `different email ${replica.id}`,
      });
    }
  });

  it('changes awareness on disconnect', async () => {
    // since we're now simulating no more connections, broadcast does nothing
    const newBroadcast = async (_: string, __: string, ___: Uint8Array) => {};

    doc!.broadcast = newBroadcast;

    for (const replica of Object.values(getDefined(replicas))) {
      onDisconnect(replica.id, getDefined(doc));
    }

    await waitForExpect(() => {
      const states = Array.from(doc?.awareness.getStates().values());
      expect(states).toHaveLength(0);
    });
  });
});
