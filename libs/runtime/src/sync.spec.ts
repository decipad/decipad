import { nanoid } from 'nanoid';
import { Server as WebSocketServer, WebSocket } from 'mock-socket';
import waitForExpect from 'wait-for-expect';
import { DeciRuntime } from './';
import fetch from 'jest-fetch-mock';
import { Subscription } from 'rxjs';
import { Editor, createEditor, Operation, Node } from 'slate';
import { PadEditor } from './pad-editor';
import randomChar from './utils/random-char';
import { toJS } from './utils/to-js';
import { apiServer, createWebsocketServer, timeout, TestStorage } from '@decipad/testutils';

waitForExpect.defaults.interval = 500;

const fetchPrefix = 'http://localhost:3333';
const maxTinyTimeout = 50;
const maxSmallTimeout = 500;
const replicaCount = 2;

describe('sync', () => {
  const replicas: DeciRuntime[] = [];
  let websocketServer: WebSocketServer;
  const padId = nanoid();
  const padContents: PadEditor[] = [];
  const padSubscriptions: Subscription[] = [];
  const padEditors: Editor[] = [];
  let deciWebsocketServer = null;

  beforeAll(() => {
    for (let i = 0; i < replicaCount; i++) {
      replicas.push(new DeciRuntime({ userId: nanoid(), actorId: nanoid() }));
    }
  });

  beforeAll(() => {
    websocketServer = new WebSocketServer('ws://localhost:3333/ws');
    deciWebsocketServer = createWebsocketServer();
    websocketServer.on('connection', deciWebsocketServer.socketHandler);

    fetch.mockIf(() => true, apiServer(deciWebsocketServer, {
      fetchPrefix,
      maxTinyTimeout,
    }));
  });

  it.skip('can send and receive extraneous websocket messages', (done) => {
    const runtime = replicas[0];
    const WebsocketClass = runtime.websocketImpl();
    const websocket = new WebsocketClass('bogus url');
    let hadResponse = false;
    let completed = false;
    websocket.onopen = (event: Event) => {
      if (completed) {
        return;
      }
      expect(event).toBeDefined();
      expect(websocket.binaryType).toBe('blob');
      expect(websocket.extensions).toBe(undefined);
      expect(websocket.protocol).toBe('thisisagreattokenjustforyou');
      expect(websocket.url).toBe('ws://localhost:3333/ws');

      websocket.onclose = (event: Event) => {
        expect(event).toBeDefined();
        expect(hadResponse).toBe(true);
        expect(websocket.readyState).toBe(WebSocket.CLOSED);
        completed = true;
        done();
      };

      websocket.onmessage = (event: MessageEvent) => {
        const m = JSON.parse(event.data.toString());
        expect(m).toMatchObject({ type: 'pong' });
        hadResponse = true;
        websocket.close();
      };
    };

    websocket.send(JSON.stringify({ type: 'ping' }));

    expect(websocket.readyState).toBe(WebSocket.CONNECTING);
  });

  it('creates a pad on one of the replicas', async () => {
    const replica = replicas[0];
    const content = replica.startPadEditor(padId, {
      storage: new TestStorage(),
    });
    padContents.push(content);

    const editor = createEditor();
    padEditors.push(editor);
    padSubscriptions.push(wireEditor(editor, content));
  });

  it('creates other replicas', async () => {
    for (let i = 1; i < replicaCount; i++) {
      const content = replicas[i].startPadEditor(padId, {
        storage: new TestStorage(),
      });
      padContents.push(content);

      const editor = createEditor();
      padEditors.push(editor);
      padSubscriptions.push(wireEditor(editor, content));
    }
  });

  it('gets the pad contents', async () => {
    let first;
    for (const rep of padContents) {
      const content = await rep.getValue();
      if (!first) {
        first = content;
      } else {
        expect(content).toMatchObject(first);
      }
    }
  }, 10000);

  it('makes random changes to the editors', async () => {
    await randomChangesToEditors(padEditors, 100);
    console.log('---------');
  }, 90000);

  it('pad contents converge', async () => {
    await waitForExpect(
      () => {
        const expectedValue = padContents[0].getValue();
        const expectedValues = padContents.map(() => toJS(expectedValue));
        const values = padContents.map((pc) => pc.getValue());

        // for (const value of values) {
        //   console.log(JSON.stringify(value));
        // }

        expect(values).toMatchObject(expectedValues);
      },
      30000,
      2000
    );
  }, 40000);

  it('pad internals are equal', () => {
    const externalValues = padContents.map((pc) => pc.getValue());
    const internalValues = padContents.map((pc) => toJS(pc.replica.sync.lastFromRemote.value));

    for (const value of internalValues) {
      console.log(JSON.stringify(value));
    }

    expect(externalValues).toMatchObject(internalValues);
  });

  it('pad contents match each editor content', () => {
    const expectedValues = padContents.map((pc) => pc.getValue());
    const values = padEditors.map((pe) => toJS(pe.children));
    expect(values).toMatchObject(expectedValues);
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


function wireEditor(editor: Editor, content: PadEditor) {
  const sub = content.slateOps().subscribe((ops) => {
    Editor.withoutNormalizing(editor, () => {
      for (const op of ops) {
        editor.apply(op);
      }
    });
  });

  editor.children = content.getValue();
  editor.onChange = () => {
    const ops = editor.operations;
    if (ops && ops.length) {
      editor.operations = [];
      content.sendSlateOperations(ops);
    }
  };

  return sub;
}

async function randomChangesToEditors(editors: Editor[], changeCount: number) {
  await Promise.all(
    editors.map((editor) => randomChangesToEditor(editor, changeCount))
  );
}

async function randomChangesToEditor(editor: Editor, changeCount: number) {
  for (let i = 0; i < changeCount; i++) {
    await randomSmallTimeout();
    const ops = randomChangeToEditor(editor);
    Editor.withoutNormalizing(editor, () => {
      for (const op of ops) {
        editor.apply(op);
      }
    });
  }
}

function randomChangeToEditor(editor: Editor): Operation[] {
  const candidates = editor.children;
  const candidateIndex = pickRandomIndex(candidates);
  const candidate = candidates[candidateIndex] as { children: Node[] };
  const text = ((candidate.children as Node[])[0] as { text: string })
    .text as string;

  if (text.length < 6) {
    return randomInsert(candidateIndex, text);
  }

  // TODO: random merge
  const candidateOp = pickRandom([randomInsert/*, randomRemove, randomSplit*/]);

  return candidateOp(candidateIndex, text, candidate);
}

function randomInsert(index: number, text: string): Operation[] {
  const ops: Operation[] = [];
  const pos = pickRandomIndex(text);
  ops.push({
    type: 'insert_text',
    path: [index, 0],
    offset: pos,
    text: randomChar(),
  });

  return ops;
}

function randomRemove(index: number, text: string): Operation[] {
  const ops: Operation[] = [];
  const pos = pickRandomIndex(text);
  ops.push({
    type: 'remove_text',
    path: [index, 0],
    offset: pos,
    text: text[pos],
  });

  return ops;
}

function randomSplit(index: number, text: string, node: Element): Operation[] {
  const ops: Operation[] = [];
  const pos = pickRandomIndex(text);
  const { children: _, ...props } = node;

  ops.push({
    type: 'split_node',
    path: [index, 0],
    position: pos,
    properties: {},
  });

  ops.push({
    type: 'split_node',
    path: [index],
    position: 1,
    properties: {
      ...props,
      id: nanoid(),
    } as Partial<Sync.Node>,
  });

  return ops;
}

function randomSmallTimeout() {
  return timeout(Math.floor(Math.random() * maxSmallTimeout));
}

function pickRandom(arr: Array<any>): any {
  const index = pickRandomIndex(arr);
  return arr[index];
}

function pickRandomIndex(arr: Array<any> | string): number {
  return Math.floor(Math.random() * arr.length);
}
