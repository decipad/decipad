import React, { useState } from 'react';
import { ELEMENT_H1, ELEMENT_PARAGRAPH } from '@udecode/plate';
import { Editor, createEditor } from 'slate';
import waitForExpect from 'wait-for-expect';
import { render } from '@testing-library/react';
import { getDefined } from '@decipad/utils';
import { withDocSync } from '.';

// USE browserType.launchPersistentContext(userDataDir[, options])
// SEE https://playwright.dev/docs/api/class-browsertype#browser-type-launch-persistent-context

interface TestComponentProps {
  editor: Editor;
  onLoaded?: (source: string) => void;
  onChange?: () => void;
}

const TestComponent = ({ editor, onChange, onLoaded }: TestComponentProps) => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const syncEditor = withDocSync(editor, 'docid');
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
  return <pre>{JSON.stringify({ loaded })}</pre>;
};

describe('pad editor persistence', () => {
  let editor: Editor | undefined;
  let onLoadedImpl: (source: string) => void | undefined;
  const onLoaded = (source: string) => {
    if (onLoadedImpl) {
      onLoadedImpl(source);
    }
  };

  let onChangeImpl: () => void | undefined;
  const onChange = () => {
    if (onChangeImpl) {
      onChangeImpl();
    }
  };
  beforeAll(() => {
    editor = createEditor();
  });

  test('indexeddb', () => {
    expect('indexedDB' in window).toBe(true);
  });

  test('loads', async () => {
    let loaded = false;

    onLoadedImpl = (source: string) => {
      expect(source).toBe('database');
      loaded = true;
    };
    render(
      <TestComponent
        editor={getDefined(editor)}
        onLoaded={onLoaded}
        onChange={onChange}
      />
    );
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
  });

  test('loads document as was saved', async () => {
    const editor2 = createEditor();
    const syncEditor = withDocSync(editor2, 'docid');

    expect(syncEditor.children).toMatchObject([
      {
        type: ELEMENT_H1,
        id: '6d1c2bbb-e354-4e73-83d4-77494a43327e',
        children: [{ text: 'A new string of text to be inserted.' }],
      },
      {
        type: ELEMENT_PARAGRAPH,
        id: '000000000000000000000',
        children: [
          {
            text: '',
          },
        ],
      },
    ]);

    syncEditor.destroy();
  });
});
