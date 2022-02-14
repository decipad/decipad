import { thro } from '@decipad/utils';
import { createEditorPlugins } from '@udecode/plate';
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

const insert = (key: string) => {
  const event = new KeyboardEvent('keydown', {
    key,
    cancelable: true,
    // @ts-expect-error nonstandard but widely supported property
    which:
      key === '='
        ? 187
        : thro(new Error(`Do not know key code for key ${key}`)),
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
  it('changes to a code block when = is pressed', () => {
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: 'a ' }] },
    ] as Element[];
    editor.selection = {
      anchor: { path: [0, 0], offset: 'a '.length },
      focus: { path: [0, 0], offset: 'a '.length },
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
});
