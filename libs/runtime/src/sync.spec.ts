import { DeciRuntime } from './';
import { nanoid } from 'nanoid';
import { Server as WebSocketServer } from 'mock-socket';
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

  beforeAll(() => {
    fetch.resetMocks();
    fetch.dontMock();
  });

  beforeAll(() => {
    websocketServer = new WebSocketServer('ws://localhost:3333');
  });

  beforeAll(() => {
    for (let i = 0; i < REPLICA_COUNT; i++) {
      const userId = nanoid();
      const actorId = nanoid();
      replicas.push(new DeciRuntime(userId, actorId));
    }
  });

  it('does not start connected', async () => {
    await timeout(1000);
    expect(websocketServer.clients()).toHaveLength(0);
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

  it('starts api server', () => {
    fetch.enableMocks();
    fetch.mockIf(/^http:\/\/localhost:3000\/api\/.*$/, apiServer());
  });

  it('waits a bit', async () => {
    await timeout(4000);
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

function apiServer() {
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

      // TODO: websocket notify subscribers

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

      // TODO: websocket notify subscribers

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

function randomSmallTimeout() {
  return timeout(Math.floor(Math.random() * AVERAGE_SMALL_TIMEOUT));
}
