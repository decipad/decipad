import { thro } from '@decipad/utils';
import { createEditorPlugins, getNode } from '@udecode/plate';
import { Editor } from 'slate';
import {
  Element,
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
} from '../../elements';
import { createNormalizeCodeBlockPlugin } from '../NormalizeCodeBlock/createNormalizeCodeBlockPlugin';
import { createAutoFormatCodeBlockPlugin } from './autoFormatCodeBlockPlugin';

let editor: Editor;
beforeEach(() => {
  editor = createEditorPlugins({
    plugins: [
      createAutoFormatCodeBlockPlugin(),
      createNormalizeCodeBlockPlugin(),
    ],
  });
});

const insert = (key: '=' | 'Backspace') => {
  const genKeyCode = () => {
    switch (key) {
      case '=':
        return 187;
      case 'Backspace':
        return 8;
      default:
        return thro(new Error(`Do not know key code for key ${key}`));
    }
  };
  const event = new KeyboardEvent('keydown', {
    key,
    cancelable: true,
    // @ts-expect-error nonstandard but widely supported property
    which: genKeyCode(),
  });

  // @ts-expect-error DOM KeyboardEvent vs React event
  createAutoFormatCodeBlockPlugin().onKeyDown?.(editor)(event);
  if (!event.defaultPrevented) {
    switch (key) {
      case '=':
        editor.insertText(key);
        break;
      case 'Backspace':
        editor.deleteBackward('character');
        break;
      default:
        throw new Error(`Do not know what to do with key ${key}`);
    }
  }
};

describe('Auto Format Code Block Plugin', () => {
  it('changes to a code block when = is pressed after a word', () => {
    const initialText = 'a ';

    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: initialText }] },
    ] as Element[];

    editor.selection = {
      anchor: { path: [0, 0], offset: initialText.length },
      focus: { path: [0, 0], offset: initialText.length },
    };

    insert('=');
    expect(editor.children).toEqual([
      {
        type: ELEMENT_CODE_BLOCK,
        children: [
          {
            type: ELEMENT_CODE_LINE,
            children: [{ text: 'a =' }],
          },
        ],
      },
    ]);
  });

  it('changes to a code block when = is pressed at the start of a line', () => {
    const initialText = '';

    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: initialText }] },
    ] as Element[];

    editor.selection = {
      anchor: { path: [0, 0], offset: initialText.length },
      focus: { path: [0, 0], offset: initialText.length },
    };

    insert('=');
    expect(editor.children).toEqual([
      {
        type: ELEMENT_CODE_BLOCK,
        children: [
          {
            type: ELEMENT_CODE_LINE,
            children: [{ text: '' }],
          },
        ],
      },
    ]);
  });
});
