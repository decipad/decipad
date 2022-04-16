import {
  createAutoformatPlugin,
  createPlateEditor,
  TEditor,
} from '@udecode/plate';
import { Transforms } from 'slate';
import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import { doesSelectionAllowTextStyling } from './doesSelectionAllowTextStyling';
import { autoformatMarks } from './autoformatMarks';

let editor: TEditor;

describe('queries that allow styling', () => {
  it('can style a paragraph', () => {
    const someText = 'a perfectly normal sentence';
    editor = createPlateEditor({
      plugins: [],
    });
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: someText }] },
    ];
    Transforms.select(editor, { path: [0, 0], offset: someText.length });
    expect(doesSelectionAllowTextStyling(editor)).toBe(true);
  });

  it('cannot style inline code', () => {
    const codeText = '`code';
    editor = createPlateEditor({
      plugins: [
        createAutoformatPlugin({ options: { rules: autoformatMarks } }),
      ],
    });
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: codeText }] },
    ];
    Transforms.select(editor, { path: [0, 0], offset: codeText.length });
    editor.insertText('`');
    expect(editor.children).toMatchObject([
      {
        children: [
          {
            code: true,
            text: 'code',
          },
        ],
        type: 'p',
      },
    ]);
    Transforms.select(editor, { path: [0, 0], offset: 0 });
    editor.insertText('**');
    Transforms.select(editor, { path: [0, 0], offset: codeText.length + 1 });
    editor.insertText('**');
    expect(editor.children).toMatchObject([
      {
        children: [
          {
            code: true,
            text: '**code**',
          },
        ],
        type: 'p',
      },
    ]);
  });
});
