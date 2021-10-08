/* eslint-disable jest/expect-expect */
import { Server as WebSocketServer } from 'mock-socket';
import { act } from 'react-dom/test-utils';
import { nanoid } from 'nanoid';
import waitForExpect from 'wait-for-expect';
import { createEditor } from 'slate';
import fetch from 'jest-fetch-mock';
import { tickUntil } from '@decipad/testutils';
import { testSyncRoom } from './utils/test-sync-room';
import { randomChangesToEditors } from './utils/random-changes';
import { clone } from './utils/clone';
import { withDocSync, DocSyncEditor } from '.';

waitForExpect.defaults.interval = 500;
const FAKE_TIME_TICK_MS = 100;
const replicaCount = 2;
const randomChangeCountPerReplica = 100;

describe('sync many', () => {
  const editors: DocSyncEditor[] = [];

  let websocketServer: WebSocketServer;
  const docId = nanoid();
  const room = testSyncRoom(docId);

  beforeAll(() => {
    websocketServer = new WebSocketServer('ws://localhost:3333/ws/docid');
    websocketServer.on('connection', room);
    websocketServer.start();
  });

  beforeAll(() => {
    act(() => {
      for (let i = 0; i < replicaCount; i += 1) {
        const editor = withDocSync(createEditor(), docId);
        editors.push(editor);
      }
    });
  });

  afterAll(() => {
    for (const editor of editors) {
      editor.destroy();
    }
  });

  beforeAll(() => {
    fetch.doMock();
    fetch.mockResponse(async (req) => {
      if (
        req.method === 'GET' &&
        req.url === 'http://localhost:4200/api/auth/token?for=pubsub'
      ) {
        return 'hereisatokenforyou';
      }
      throw new Error(`Invalid URL:${req.url}`);
    });
  });

  it('all editors connect', async () => {
    await Promise.all(
      editors.map(
        (editor) =>
          new Promise<void>((resolve) => {
            editor.onConnected(() => {
              console.log('connected');
              resolve();
            });
          })
      )
    );

    for (const editor of editors) {
      expect(editor.connected).toBe(true);
    }
  });

  it('makes random changes to the editors and pad contents converge', async () => {
    expect(editors.length).toBeGreaterThan(0);

    await randomChangesToEditors(editors, randomChangeCountPerReplica);

    // eslint-disable-next-line no-unused-expressions
    await waitForExpect(() => {
      const expectedContents = clone(editors[0].children);
      expect(editors.length).toBe(replicaCount);
      for (const editor2 of editors.slice(1)) {
        expect(editor2.children).toMatchObject(expectedContents);
      }
    }, 29000);
    expect(editors[0].children.length).toBeGreaterThan(0);
  }, 30000);

  // eslint-disable-next-line jest/no-done-callback
  afterAll((done) => {
    websocketServer.stop(done);
  });
});
