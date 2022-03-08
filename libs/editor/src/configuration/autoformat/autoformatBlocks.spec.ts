import { kinds } from '@decipad/editor-types';
import {
  createAutoformatPlugin,
  createEditorPlugins,
  SPEditor,
} from '@udecode/plate';
import { Transforms } from 'slate';
import { autoformatBlocks } from './autoformatBlocks';

let editor: SPEditor;
beforeEach(() => {
  editor = createEditorPlugins({
    plugins: [createAutoformatPlugin({ rules: autoformatBlocks })],
  });
  editor.children = [
    { type: kinds.ELEMENT_PARAGRAPH, children: [{ text: '' }] },
  ];
  Transforms.select(editor, [0, 0]);
});

describe('a block', () => {
  it('can be changed from paragraph to another type', () => {
    editor.insertText('#');
    editor.insertText('#');
    editor.insertText(' ');
    expect(editor.children).toMatchObject([{ type: kinds.ELEMENT_H2 }]);
  });

  it('cannot be changed from a forbidden type', () => {
    editor.children = [{ type: kinds.ELEMENT_H3, children: [{ text: '' }] }];

    editor.insertText('#');
    editor.insertText('#');
    editor.insertText(' ');
    expect(editor.children).toMatchObject([{ type: kinds.ELEMENT_H3 }]);
  });
});
describe('inserting a code block', () => {
  it('does not delete existing text', () => {
    editor.children = [
      { type: kinds.ELEMENT_PARAGRAPH, children: [{ text: 'text' }] },
    ];
    Transforms.select(editor, { path: [0, 0], offset: 2 });

    editor.insertText('`');
    editor.insertText('`');
    editor.insertText('`');
    expect(editor.children).toMatchObject([
      {
        type: kinds.ELEMENT_PARAGRAPH,
        children: [{ text: 'text' }],
      },
      { type: kinds.ELEMENT_CODE_BLOCK },
    ]);
  });
});
