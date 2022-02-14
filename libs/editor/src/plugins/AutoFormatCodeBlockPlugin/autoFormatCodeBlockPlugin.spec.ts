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
      key: '=',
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
            children: [{ text: 'a =' }],
          },
        ],
      },
    ]);
  });
});
