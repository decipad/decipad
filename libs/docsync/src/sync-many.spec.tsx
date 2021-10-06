/* eslint-disable jest/no-done-callback */
/* eslint-disable jest/expect-expect */
import { Server as WebSocketServer } from 'mock-socket';
import { useEffect, useState } from 'react';
import { act } from 'react-dom/test-utils';
import { render } from '@testing-library/react';
import { nanoid } from 'nanoid';
import waitForExpect from 'wait-for-expect';
import { Editor, createEditor } from 'slate';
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
const FAKE_TIME_TICK_MS = 100;
const replicaCount = 2;
const randomChangeCountPerReplica = 100;

function TestComponent({ editor, onChange, onLoaded }: TestComponentProps) {
  const [loaded, setLoaded] = useState<boolean>(false);
  const syncEditor = withDocSync(editor, 'docid');
  useEffect(() => {
    syncEditor.onLoaded((source: string) => {
      act(() => setLoaded(true));

      if (onLoaded) {
        act(() => onLoaded(source));
      }
    });
    syncEditor.onChange = () => {
      if (onChange) {
        act(() => onChange());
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
    websocketServer = new WebSocketServer('ws://localhost:3333/ws/docid');
    websocketServer.on('connection', room);
    websocketServer.start();
  });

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

  afterAll((done) => {
    websocketServer.stop(done);
  });
});
