import {
  CodeBlockElement,
  CodeLineElement,
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
} from '@decipad/editor-types';
import { createPlateEditor } from '@udecode/plate';
import { createTabIndentPlugin } from './createTabIndentPlugin';

const getNewEditorState = () => [
  {
    type: ELEMENT_CODE_BLOCK,
    id: 'id',
    children: [
      {
        type: ELEMENT_CODE_LINE,
        id: 'id',
        children: [
          {
            text: '',
          },
        ],
      },
    ],
  } as CodeBlockElement,
];

const codeLine = (code: string): CodeLineElement => {
  return {
    type: 'code_line',
    id: 'id',
    children: [
      {
        text: code,
      },
    ],
  };
};

describe('Pressing TAB indents inside codelines', () => {
  it('adds a tab to the code line', () => {
    const editor = createPlateEditor();
    editor.children = getNewEditorState();
    editor.selection = {
      anchor: { path: [0, 0, 0], offset: 0 },
      focus: { path: [0, 0, 0], offset: 0 },
    };

    const event = new KeyboardEvent('keydown', {
      key: 'Tab',
    });

    // @ts-expect-error DOM KeyboardEvent vs React event
    createTabIndentPlugin().handlers?.onKeyDown(editor)(event);
    expect(editor.children).toMatchObject([
      { type: 'code_block', children: [codeLine('\t')] },
    ]);
  });
});
