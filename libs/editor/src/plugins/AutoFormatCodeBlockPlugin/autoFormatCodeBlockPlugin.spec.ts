import { createEditorPlugins, PlatePlugin, SPEditor } from '@udecode/plate';
import { toKeyCode } from 'is-hotkey';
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

const insert = (key: '=' | 'backspace', plugin?: PlatePlugin<SPEditor>) => {
  let autoFormatPlugin = plugin;

  if (!plugin) {
    autoFormatPlugin = createAutoFormatCodeBlockPlugin();
  }

  const event = new KeyboardEvent('keydown', {
    key,
    cancelable: true,
    // @ts-expect-error nonstandard but widely supported property
    which: toKeyCode(key),
  });

  // @ts-expect-error DOM KeyboardEvent vs React event
  autoFormatPlugin?.onKeyDown?.(editor)(event);

  if (!event.defaultPrevented) {
    switch (key) {
      case '=':
        editor.insertText(key);
        break;
      case 'backspace':
        // @ts-expect-error DOM KeyboardEvent vs React event
        autoFormatPlugin?.onKeyDown?.(editor)(event);
        break;
      default:
        throw new Error(`Do not know what to do with key ${key}`);
    }
  }

  return autoFormatPlugin;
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

  it('changes back to paragraph when backspace is pressed', () => {
    const initialText = 'a ';

    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: initialText }] },
    ] as Element[];

    editor.selection = {
      anchor: { path: [0, 0], offset: initialText.length },
      focus: { path: [0, 0], offset: initialText.length },
    };

    const plugin = insert('=');
    insert('backspace', plugin);

    expect(editor.children).toEqual([
      { type: ELEMENT_PARAGRAPH, children: [{ text: 'a =' }] },
    ]);
  });

  it('changes back to paragraph when backspace is pressed and keeps the =', () => {
    const initialText = '';

    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: initialText }] },
    ] as Element[];

    editor.selection = {
      anchor: { path: [0, 0], offset: initialText.length },
      focus: { path: [0, 0], offset: initialText.length },
    };

    const plugin = insert('=');
    insert('backspace', plugin);

    expect(editor.children).toEqual([
      { type: ELEMENT_PARAGRAPH, children: [{ text: '=' }] },
    ]);
  });
});
