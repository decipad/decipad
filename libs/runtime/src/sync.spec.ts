import { DeciRuntime } from './';
import { nanoid } from 'nanoid';
import { Server } from 'mock-socket';
import { timeout } from './utils/timeout';
import fetch from 'jest-fetch-mock';
import { PadEditor } from './pad-editor';

const REPLICA_COUNT = 3;

describe('sync', () => {
  const replicas: DeciRuntime[] = [];
  let server: Server;
  const workspaceId = nanoid();
  const padId = nanoid();
  const padContents: PadEditor[] = [];

  beforeAll(() => {
    fetch.resetMocks();
    fetch.mockIf(/^.*$/, async (req) => {
      if (req.url) {
        return {
          status: 404,
          body: 'Not found',
        };
      }
      return {
        status: 404,
        body: 'Not found',
      };
    });
  });

  beforeAll(() => {
    server = new Server('ws://localhost:3333');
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
    expect(server.clients()).toHaveLength(0);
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

    padContents.push(replica.workspace(workspaceId).pads.edit(padId));
  });

  afterAll(() => {
    for (const replica of replicas) {
      replica.stop();
    }
  });

  afterAll((done) => {
    server.stop(done);
  });
});
