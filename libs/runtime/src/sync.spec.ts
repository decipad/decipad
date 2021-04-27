import { DeciRuntime } from './';
import { nanoid } from 'nanoid';
import { Server as WebSocketServer, WebSocket } from 'mock-socket';
import { timeout } from './utils/timeout';
import fetch from 'jest-fetch-mock';
import Automerge from 'automerge';
import { Subscription } from 'rxjs';
import { PadEditor } from './pad-editor';

const REPLICA_COUNT = 3;
const AVERAGE_SMALL_TIMEOUT = 200;

describe('sync', () => {
  const replicas: DeciRuntime[] = [];
  let websocketServer: WebSocketServer;
  const workspaceId = nanoid();
  const padId = nanoid();
  const padContents: PadEditor[] = [];
  const padSubscriptions: Subscription[] = [];
  let deciWebsocketServer = null;

  beforeAll(() => {
    fetch.resetMocks();
    fetch.dontMock();
  });

  beforeAll(() => {
    for (let i = 0; i < REPLICA_COUNT; i++) {
      const userId = nanoid();
      const actorId = nanoid();
      replicas.push(new DeciRuntime(userId, actorId));
    }
  });

  it('creates a pad on one of the replicas', async () => {
    const replica = replicas[0];
    const workspace = {
      id: workspaceId,
      name: 'Test workspace',
      permissions: [],
    };
    await replica.workspaces.create(workspace);

    const newPad = {
      id: padId,
      name: 'Test pad 1',
      workspaceId: workspaceId,
      lastUpdatedAt: new Date(),
      permissions: [],
      tags: ['tag 1', 'tag 2'],
    };
    await replica.workspace(workspaceId).pads.create(newPad);

    const content = replica.workspace(workspaceId).pads.edit(padId);
    padContents.push(content);
    padSubscriptions.push(
      content.slateOps().subscribe((op) => {
        console.log('pad #0 op:', op);
      })
    );
  });

  it('tries to load pad on other replicas to no avail', async () => {
    for (let i = 1; i < REPLICA_COUNT; i++) {
      const content = replicas[i].workspace(workspaceId).pads.edit(padId);
      padContents.push(content);

      padSubscriptions.push(
        content.slateOps().subscribe((op) => {
          console.log(`pad #${i} slate op:`, op);
        })
      );
    }

    const [, ...reps] = padContents;
    let hasResponses = false;
    for (const rep of reps) {
      rep.getValueEventually().then(() => {
        hasResponses = true;
      });
    }

    await timeout(3000);
    expect(hasResponses).toBe(false);
  });

  it('waits a bit', async () => {
    await timeout(3000);
  });

  it('starts api and websocket server', () => {
    websocketServer = new WebSocketServer('ws://localhost:3333');
    deciWebsocketServer = createDeciWebsocketServer();
    websocketServer.on('connection', deciWebsocketServer.socketHandler);

    fetch.enableMocks();
    fetch.mockIf(
      /^http:\/\/localhost:3000\/api\/.*$/,
      apiServer(deciWebsocketServer)
    );
  });

  it('waits a bit', async () => {
    await timeout(4000);
  });

  it.skip('gets the pad contents', async () => {
    let first;
    for (const rep of padContents) {
      const content = await rep.getValueEventually();
      if (!first) {
        first = content;
      } else {
        expect(content).toBe(first);
      }
    }
  });

  afterAll(() => {
    for (const sub of padSubscriptions) {
      sub.unsubscribe();
    }
  });

  afterAll(() => {
    for (const replica of replicas) {
      replica.stop();
    }
  });

  afterAll((done) => {
    websocketServer.stop(done);
  });
});

function apiServer(deciWebsocketServer: DeciWebsocketServer) {
  const store = new Map<string, string>();
  return async (req: Request) => {
    console.log(req.method + ' ' + req.url);
    await randomSmallTimeout();

    let resp;
    if (req.method === 'PUT') {
      if (req.url.endsWith('/changes')) {
        resp = await changes(req);
      } else {
        resp = await put(req);
      }
    } else {
      resp = await get(req);
    }

    await randomSmallTimeout();
    return resp;
  };

  async function changes(req: Request) {
    if (store.has(req.url)) {
      const before = Automerge.load(store.get(req.url)!);
      const changes = await req.json();
      const after = Automerge.applyChanges(before, changes);
      await randomSmallTimeout();
      store.set(req.url, Automerge.save(after));

      // websocket notify subscribers
      deciWebsocketServer.notify(req.url, JSON.stringify(changes));

      return {
        status: 201,
      };
    }

    return {
      status: 404,
    };
  }

  async function put(req: Request) {
    if (store.has(req.url)) {
      const before = Automerge.load(req.url);
      const remote = Automerge.load(await req.text());
      const after = Automerge.merge(before, remote);

      await randomSmallTimeout();
      store.set(req.url, Automerge.save(after));

      // websocket notify subscribers
      const changes = Automerge.getChanges(before, after);
      deciWebsocketServer.notify(req.url, JSON.stringify(changes));

      return {
        status: 201,
      };
    }

    return {
      status: 404,
    };
  }

  async function get(req: Request) {
    if (store.has(req.url)) {
      return {
        status: 200,
        body: store.get(req.url),
      };
    }

    return {
      status: 404,
    };
  }
}

function createDeciWebsocketServer(): DeciWebsocketServer {
  const subscriptions = new Map<string, WebSocket[]>();

  function socketHandler(socket: WebSocket) {
    console.log('websocket conn');
    socket.on('message', (message) => {
      console.log('websocket message', message);
      const [op, topic] = JSON.parse(message.toString()) as [string, string];
      let topicSubscriptions = subscriptions.get(topic);
      if (!topicSubscriptions) {
        topicSubscriptions = [];
        subscriptions.set(topic, topicSubscriptions);
      }

      switch (op) {
        case 'subscribe':
          topicSubscriptions.push(socket);
          socket.send(JSON.stringify({ o: 's', t: topic }));
          break;

        case 'unsubscribe':
          {
            const index = topicSubscriptions.indexOf(socket);
            if (index >= 0) {
              topicSubscriptions.splice(index, 1);
            }
            socket.send(JSON.stringify({ o: 'u', t: topic }));
          }

          break;

        default:
          throw new Error('unrecognized operation: ' + op);
      }
    });

    socket.on('close', () => {
      for (const sockets of subscriptions.values()) {
        const index = sockets.indexOf(socket);
        if (index >= 0) {
          sockets.splice(index, 1);
        }
      }
    });
  }

  function notify(topic: string, message: string) {
    const sockets = subscriptions.get(topic) || [];
    for (const socket of sockets) {
      try {
        socket.send(message);
      } catch (err) {
        console.error('Error sending message:', err);
      }
    }
  }

  return {
    socketHandler,
    notify,
  };
}

function randomSmallTimeout() {
  return timeout(Math.floor(Math.random() * AVERAGE_SMALL_TIMEOUT));
}

interface DeciWebsocketServer {
  socketHandler(socket: WebSocket): void;
  notify(topic: string, message: string): void;
}
