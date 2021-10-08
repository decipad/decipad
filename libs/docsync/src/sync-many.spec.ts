/* eslint-disable jest/expect-expect */
import { Server as WebSocketServer, WebSocket } from 'mock-socket';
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
const FAKE_TIME_TICK_MS = 50;
const replicaCount = 2;
const randomChangeCountPerReplica = 20;

describe('sync many', () => {
  const editors: DocSyncEditor[] = [];

  let websocketServer: WebSocketServer;
  const docId = nanoid();
  const room = testSyncRoom(docId);

  beforeAll(() => {
    const wsUrl = `ws://localhost:3333/ws?doc=/${docId}`;
    console.log('mocking WS server with URL', wsUrl);
    websocketServer = new WebSocketServer(wsUrl, {
      selectProtocol: (protocols) => {
        expect(protocols).toHaveLength(1);
        const protocol = protocols[0];
        expect(protocol.length).toBeGreaterThan(0);
        console.log('protocol:', protocol);
        return protocol;
      },
    });
    websocketServer.on('connection', room);
    websocketServer.start();
  });

  afterAll(() => {
    for (const editor of editors) {
      editor.destroy();
    }
  });

  beforeAll(() => {
    fetch.mockResponse('hereisatokenforyou');
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('all editors connect', async () => {
    fetch.mockResponse('hereisatokenforyou');

    for (let i = 0; i < replicaCount; i += 1) {
      const editor = withDocSync(createEditor(), docId, {
        WebSocketPolyfill: WebSocket as typeof global.WebSocket,
      });
      editors.push(editor);
    }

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
    jest.useFakeTimers();

    await randomChangesToEditors(editors, randomChangeCountPerReplica);
    console.log('done with changes');

    await waitForExpect(async () => {
      const expectedContents = clone(editors[0].children);
      expect(editors.length).toBe(replicaCount);
      for (const editor2 of editors.slice(1)) {
        expect(editor2.children).toMatchObject(expectedContents);
      }
    }, 30000);
    expect(editors[0].children.length).toBeGreaterThan(0);
  }, 60000);

  // eslint-disable-next-line jest/no-done-callback
  afterAll((done) => {
    websocketServer.stop(done);
  });
});
