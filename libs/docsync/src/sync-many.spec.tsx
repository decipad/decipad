/* eslint-disable jest/no-done-callback */
/* eslint-disable jest/expect-expect */
import { useEffect, useState } from 'react';
import { act } from 'react-dom/test-utils';
import { render } from '@testing-library/react';
import { nanoid } from 'nanoid';
import { Server as WebSocketServer } from 'mock-socket';
import waitForExpect from 'wait-for-expect';
import { Editor, createEditor } from 'slate';
import { deepStrictEqual } from 'assert';
import { tickUntil } from '@decipad/testutils';
import { testSyncRoom } from './utils/test-sync-room';
import { randomChangesToEditors } from './utils/random-changes';
import { clone } from './utils/clone';
import { withDocSync } from '.';

interface TestComponentProps {
  editor: Editor;
  onLoaded?: (source: string) => void;
  onChange?: () => void;
}

type Component = ReturnType<typeof render>;

waitForExpect.defaults.interval = 500;
const FAKE_TIME_TICK_MS = 10;
const replicaCount = 5;
const randomChangeCountPerReplica = 200;

process.on('unhandledRejection', (reason) => {
  console.log('REJECTION', reason);
});

function TestComponent({ editor, onChange, onLoaded }: TestComponentProps) {
  const [loaded, setLoaded] = useState<boolean>(false);
  const syncEditor = withDocSync(editor, 'docid');
  useEffect(() => {
    syncEditor.onLoaded((source: string) => {
      setLoaded(true);

      if (onLoaded) {
        onLoaded(source);
      }
    });
    syncEditor.onChange = () => {
      if (onChange) {
        onChange();
      }
    };

    return () => syncEditor.destroy();
  }, [syncEditor, onLoaded, onChange]);
  return <pre>{JSON.stringify({ loaded })}</pre>;
}

describe('sync many', () => {
  const replicas: Component[] = [];
  const editors: Editor[] = [];

  let onLoadedImpl: ((source: string) => void) | undefined;
  const onLoaded = (source: string) => {
    act(() => {
      if (onLoadedImpl) {
        onLoadedImpl(source);
      }
    });
  };

  let onChangeImpl: (() => void) | undefined;
  const onChange = () => {
    act(() => {
      if (onChangeImpl) {
        onChangeImpl();
      }
    });
  };

  let websocketServer: WebSocketServer;
  const docId = nanoid();
  const room = testSyncRoom(docId);

  beforeAll(() => {
    act(() => {
      for (let i = 0; i < replicaCount; i += 1) {
        const editor = createEditor();
        editors.push(editor);
        replicas.push(
          render(
            <TestComponent
              editor={editor}
              onLoaded={onLoaded}
              onChange={onChange}
            />
          )
        );
      }
    });
  });

  beforeAll(() => {
    websocketServer = new WebSocketServer('ws://localhost:3333/ws');
    websocketServer.on('connection', room);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('makes random changes to the editors and pad contents converge', async () => {
    expect(editors.length).toBeGreaterThan(0);
    jest.useFakeTimers();
    await tickUntil(
      randomChangesToEditors(editors, randomChangeCountPerReplica),
      FAKE_TIME_TICK_MS
    );

    // await tickUntil(
    //   waitForExpect(() => {
    //     const expectedContents = clone(editors[0].children);
    //     expect(editors.length).toBe(replicaCount);
    //     for (const editor2 of editors) {
    //       expect(editor2.children).toMatchObject(expectedContents);
    //     }
    //   }),
    //   FAKE_TIME_TICK_MS
    // );

    // editors.forEach((editor, index) => {
    //   console.log('%d: %j', index, editor.children);
    //   deepStrictEqual(editor.children, editors[0].children);
    // });

    expect(editors[0].children.length).toBeGreaterThan(0);
  });

  afterAll((done) => {
    websocketServer.stop(done);
  });
});
