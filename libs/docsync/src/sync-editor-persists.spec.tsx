import React, { useState } from 'react';
import { ELEMENT_H1, ELEMENT_PARAGRAPH } from '@udecode/plate';
import { Editor, createEditor } from 'slate';
import waitForExpect from 'wait-for-expect';
import { render, fireEvent, screen } from '@testing-library/react';
import { withDocSync } from '.';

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

describe('pad editor', () => {
  test('loads', async () => {
    let loaded = false;
    const editor = createEditor();
    const onLoaded = (source: string) => {
      expect(source).toBe('database');
      loaded = true;
    };
    render(<TestComponent editor={editor} onLoaded={onLoaded} />);

    editor.apply({
      type: 'insert_node',
      path: [0],
      node: { children: [{ text: '' }] },
    });

    editor.apply({
      type: 'insert_text',
      path: [0, 0],
      offset: 0,
      text: 'A new string of text to be inserted.',
    });

    await waitForExpect(() => {
      expect(loaded).toBe(true);
    });
  });

  test('loads document as was saved', async () => {
    const editor = createEditor();
    const syncEditor = withDocSync(editor, 'docid');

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
