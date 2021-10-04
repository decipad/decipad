import { useEffect, useState } from 'react';
import { act } from 'react-dom/test-utils';
import { Editor, createEditor } from 'slate';
import waitForExpect from 'wait-for-expect';
import { render } from '@testing-library/react';
import { getDefined } from '@decipad/utils';
import { withDocSync } from '.';

interface TestComponentProps {
  editor: Editor;
  onLoaded?: (source: string) => void;
  onChange?: () => void;
}

const TestComponent = ({ editor, onChange, onLoaded }: TestComponentProps) => {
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
};

describe('pad editor persistence', () => {
  let editor: Editor | undefined;
  let renderResult: ReturnType<typeof render>;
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

  beforeAll(() => {
    editor = createEditor();
  });

  afterAll(() => {
    act(() => {
      if (renderResult) {
        renderResult.unmount();
      }
    });
  });

  afterEach(() => {
    onLoadedImpl = undefined;
    onChangeImpl = undefined;
  });

  test('loads', async () => {
    let loaded = false;
    onLoadedImpl = (source: string) => {
      expect(source).toBe('database');
      loaded = true;
    };

    act(() => {
      renderResult = render(
        <TestComponent
          editor={getDefined(editor)}
          onLoaded={onLoaded}
          onChange={onChange}
        />
      );
    });
    await waitForExpect(() => {
      expect(loaded).toBe(true);
    });
  });

  test('allows some changes', async () => {
    let changed = false;
    onChangeImpl = () => {
      changed = true;
    };
    const e = getDefined(editor);

    e.apply({
      type: 'insert_node',
      path: [0],
      node: { children: [{ text: '' }] },
    });

    e.apply({
      type: 'insert_text',
      path: [0, 0],
      offset: 0,
      text: 'A new string of text to be inserted.',
    });

    await waitForExpect(() => {
      expect(changed).toBe(true);
    });

    expect(e.children).toMatchObject([
      { children: [{ text: 'A new string of text to be inserted.' }] },
    ]);

    renderResult.unmount();
  });

  test('loads document as was saved', async () => {
    const editor2 = createEditor();
    act(() => {
      renderResult = render(
        <TestComponent
          editor={editor2}
          onLoaded={onLoaded}
          onChange={onChange}
        />
      );
    });

    await waitForExpect(() => {
      expect(editor2.children).toMatchObject([
        { children: [{ text: 'A new string of text to be inserted.' }] },
      ]);
    });
  });
});
