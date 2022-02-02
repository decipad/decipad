import { createEditorPlugins, TDescendant } from '@udecode/plate';
import { Editor } from 'slate';
import {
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

describe('Auto Format Code Block Plugin', () => {
  it('changes to a code block when = is pressed', () => {
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: 'a =' }] },
    ] as TDescendant[];

    editor.selection = {
      anchor: { path: [0, 0], offset: 3 },
      focus: { path: [0, 0], offset: 3 },
    };

    const event = new KeyboardEvent('keydown', {
      key: 'space',
      cancelable: true,
    });
    // @ts-expect-error DOM KeyboardEvent vs React event
    createAutoFormatCodeBlockPlugin().onKeyDown(editor)(event);

    expect(editor.children).toEqual([
      {
        type: ELEMENT_CODE_BLOCK,
        children: [
          {
            type: ELEMENT_CODE_LINE,
            children: [{ text: 'a = ' }],
          },
        ],
      },
    ]);
  });

  it('changes to code block when the text is only =', () => {
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: '=' }] },
    ] as TDescendant[];

    editor.selection = {
      anchor: { path: [0, 0], offset: 1 },
      focus: { path: [0, 0], offset: 1 },
    };

    const event = new KeyboardEvent('keydown', {
      key: 'space',
      cancelable: true,
    });
    // @ts-expect-error DOM KeyboardEvent vs React event
    createAutoFormatCodeBlockPlugin().onKeyDown(editor)(event);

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

  it("doesn't change to code block when text before = is more than one word", () => {
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: 'a b =' }] },
    ] as TDescendant[];

    editor.selection = {
      anchor: { path: [0, 0], offset: 5 },
      focus: { path: [0, 0], offset: 5 },
    };

    const event = new KeyboardEvent('keydown', {
      key: 'space',
      cancelable: true,
    });
    // @ts-expect-error DOM KeyboardEvent vs React event
    createAutoFormatCodeBlockPlugin().onKeyDown(editor)(event);

    expect(editor.children).toEqual([
      {
        type: ELEMENT_PARAGRAPH,
        children: [
          {
            text: 'a b =',
          },
        ],
      },
    ]);
  });

  it("doesn't change to code block when there is text after =", () => {
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: 'a = b' }] },
    ] as TDescendant[];

    editor.selection = {
      anchor: { path: [0, 0], offset: 3 },
      focus: { path: [0, 0], offset: 3 },
    };

    const event = new KeyboardEvent('keydown', {
      key: 'space',
      cancelable: true,
    });
    // @ts-expect-error DOM KeyboardEvent vs React event
    createAutoFormatCodeBlockPlugin().onKeyDown(editor)(event);

    expect(editor.children).toEqual([
      {
        type: ELEMENT_PARAGRAPH,
        children: [
          {
            text: 'a = b',
          },
        ],
      },
    ]);
  });
});
