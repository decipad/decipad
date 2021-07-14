import { nanoid } from 'nanoid';
import { Subscription } from 'rxjs';
import { Server as WebSocketServer, WebSocket } from 'mock-socket';
import waitForExpect from 'wait-for-expect';
import fetch from 'jest-fetch-mock';
import { Text, List } from 'automerge';
import { createReplica, Replica } from './replica';
import { Sync } from './sync';
import randomChar from './utils/random-char';
import { toJS } from './utils/to-js';
import { apiServer, createWebsocketServer, timeout } from '@decipad/testutils';

type Model = List<Text>;

waitForExpect.defaults.interval = 500;

const replicaCount = 5;
const randomChangeCountPerReplica = 100;
const maxSmallTimeout = 500;
const maxTinyTimeout = 50;
const fetchPrefix = 'http://localhost:3333';
const maxRetryIntervalMs = 3000;
const sendChangesDebounceMs = 1;

const syncOptions = {
  start: true,
  fetchPrefix: 'http://localhost:3333',
  maxReconnectMs: 3000,
};

const initialStaticValue = '["~#iL",[["~#iM",["ops",["^0",[["^1",["action","makeList","obj","d773c7d9-291d-4550-90a9-a6212a40ac64"]],["^1",["action","link","obj","00000000-0000-0000-0000-000000000000","key","value","value","d773c7d9-291d-4550-90a9-a6212a40ac64"]]]],"actor","e304e70a-81dc-4806-87ce-462f68f4771d","seq",1,"deps",["^1",[]],"message","Initialization","undoable",false]]]]';

const optionsToTest = [
  {
    useLocalStoreEvents: false,
  },
  {
    useLocalStoreEvents: true,
  },
];

describe('sync', () => {
  describe.each(optionsToTest)('options = %j', (replicaOptions) => {
    const globalSyncs: Sync<Model>[] = [];
    const replicas: Replica<Model>[] = [];
    const subscriptions: Subscription[] = [];
    const replicaObservedValues = new Array(replicaCount);
    let websocketServer: WebSocketServer;
    let deciWebsocketServer = null;

    beforeAll(() => {
      for (let i = 0; i < replicaCount; i++) {
        const sync = new Sync<Model>(syncOptions);
        globalSyncs.push(sync);
        replicas.push(
          createReplica<Model>({
            name: 'shared1',
            userId: nanoid(),
            actorId: nanoid(),
            sync,
            fetchPrefix,
            maxRetryIntervalMs,
            sendChangesDebounceMs,
            createIfAbsent: true,
            initialValue: [],
            initialStaticValue,
            ...replicaOptions,
          })
        );
      }
    });

    beforeAll(() => {
      replicas.forEach((replica) => {
        subscriptions.push(
          replica.observable.subscribe(() => {
            // do nothing
          })
        );
      });
    });

    beforeAll(() => {
      websocketServer = new WebSocketServer('ws://localhost:3333/ws');
      deciWebsocketServer = createWebsocketServer();
      websocketServer.on('connection', deciWebsocketServer.socketHandler);

      fetch.mockIf(
        () => true,
        apiServer(deciWebsocketServer, { fetchPrefix, maxTinyTimeout })
      );
    });

    afterAll(() => {
      for (const sync of globalSyncs) {
        sync.stop();
      }
    });

    afterAll(() => {
      for (const replica of replicas) {
        replica.stop();
      }
    });

    afterAll(() => {
      for (const subscription of subscriptions) {
        subscription.unsubscribe();
      }
    });

    afterAll((done) => {
      websocketServer.stop(done);
    });

    it('can send and receive extraneous websocket messages', (done) => {
      const sync = globalSyncs[0];
      const WebsocketClass = sync.websocketImpl();
      const websocket = new WebsocketClass('bogus url');
      websocket.onopen = (event: Event) => {
        expect(event).toBeDefined();
        expect(websocket.binaryType).toBe('blob');
        expect(websocket.extensions).toBe(undefined);
        expect(websocket.protocol).toBe('thisisagreattokenjustforyou');
        expect(websocket.url).toBe('ws://localhost:3333/ws');

        websocket.onclose = () => done();

        websocket.onmessage = (event: MessageEvent) => {
          const m = JSON.parse(event.data.toString());
          expect(m).toMatchObject({ type: 'pong' });
          websocket.close();
        };
        done();
      };

      websocket.send(JSON.stringify({ type: 'ping' }));

      expect(websocket.readyState).toBe(WebSocket.CONNECTING);
    });

    it('tracks observed changes', () => {
      // Create a side-channel where we watch remote and local changes
      replicas.forEach((replica, replicaIndex) => {
        replica.observable.subscribe(({ loading, error, data }) => {
          if (error) {
            throw error;
          }
          if (!loading) {
            replicaObservedValues[replicaIndex] = data;
          }
        })
      });
    });

    it('gets the replica contents', async () => {
      let first;
      for (const rep of replicas) {
        const content = await toJS(rep.getValue());
        if (!first) {
          first = content;
        } else {
          expect(content).toMatchObject(first);
        }
      }
    }, 10000);

    it('makes random changes to the replicas', async () => {
      await randomChangesToReplicas(replicas, randomChangeCountPerReplica);
    }, 90000);

    // it('waits a bit', async () => await timeout(10000), 11000);

    it('all converges', async () => {
      await waitForExpect(
        () => {
          const expectedValue = toJS(replicas[0].getValue());
          const expectedValues = replicas.map(() => toJS(expectedValue));
          const values = replicas.map((r) => toJS(r.getValue()));
          expect(values).toMatchObject(expectedValues);
        },
        30000,
        1000
      );
    }, 40000);

    it('observed values match', () => {
      const values = replicas.map((r) => toJS(r.getValue()));
      expect(values).toMatchObject(replicaObservedValues.map(toJS));
    })
  });
});

async function randomChangesToReplicas(
  replicas: Replica<Model>[],
  changeCount: number
) {
  await Promise.all(
    replicas.map((replica) => randomChangesToReplica(replica, changeCount))
  );
}

async function randomChangesToReplica(
  replica: Replica<Model>,
  changeCount: number
) {
  for (let i = 0; i < changeCount; i++) {
    await randomSmallTimeout();
    randomChangeToReplica(replica);
  }
}

function randomChangeToReplica(replica: Replica<Model>) {
  const value = replica.getValue();
  const candidates = value!;
  const candidateIndex = pickRandomIndex(candidates);
  const candidate = candidates[candidateIndex];
  if (!candidate || candidate.length < 6) {
    return randomInsert(replica, candidateIndex);
  }

  const candidateOp = pickRandom([randomInsert, randomRemove, randomSplit]);

  candidateOp(replica, candidateIndex);
}

function randomInsert(replica: Replica<Model>, index: number) {
  replica.mutate((model) => {
    let text = model[index] as Text;
    if (text === undefined) {
      text = new Text();
      model[index] = text;
    }
    const pos = pickRandomIndex(text);
    text!.insertAt!(pos, randomChar());
  });
}

function randomRemove(replica: Replica<Model>, index: number) {
  replica.mutate((model) => {
    const text = model[index] as Text;
    const pos = pickRandomIndex(text);
    text!.deleteAt!(pos);
  });
}

function randomSplit(replica: Replica<Model>, index: number) {
  replica.mutate((model) => {
    const text = model[index] as Text;
    const pos = pickRandomIndex(text);
    const rest = new Text(text!.slice(pos).join(''));
    model[index] = new Text(text.slice(0, pos).join(''));
    model!.insertAt!(index + 1, rest);
  });
}

function randomSmallTimeout() {
  return timeout(Math.floor(Math.random() * maxSmallTimeout));
}

function pickRandom(arr: Array<any>): any {
  const index = pickRandomIndex(arr);
  return arr[index];
}

function pickRandomIndex(arr: any[] | string): number {
  return Math.floor(Math.random() * arr.length);
}

// function syncStatusDesc(status: SyncStatus): string {
//   let desc = 'UNKONWN STATUS: ' + status;
//   switch (status) {
//     case SyncStatus.Unknown:
//       desc = 'unknown';
//       break;
//     case SyncStatus.LocalChanged:
//       desc = 'local changed';
//       break;
//     case SyncStatus.RemoteChanged:
//       desc = 'remote changed';
//       break;
//     case SyncStatus.Reconciling:
//       desc = 'reconciling';
//       break;
//     case SyncStatus.Reconciled:
//       desc = 'reconciled';
//       break;
//     case SyncStatus.Errored:
//       desc = 'errored';
//       break;
//   }

//   return desc;
// }
