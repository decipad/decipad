import { render } from '@testing-library/react';
import {
  createCodeBlockPlugin,
  createEditorPlugins,
  createReactPlugin,
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
  Plate,
  SPEditor,
} from '@udecode/plate';
import { ReactEditor } from 'slate-react';
import {
  insertCodeBlockBelow,
  insertCodeBlockBelowOrReplace,
  isLastLineOfCodeBlock,
} from './codeBlock';

let editor: ReactEditor & SPEditor;
beforeEach(() => {
  editor = createEditorPlugins({
    plugins: [createReactPlugin(), createCodeBlockPlugin()],
  });
  editor.children = [{ type: ELEMENT_PARAGRAPH, children: [{ text: '' }] }];
});

describe('insertCodeBlockBelow', () => {
  it('inserts a code block including a code line', () => {
    insertCodeBlockBelow(editor, [0]);
    expect(editor.children[1]).toMatchObject({
      type: ELEMENT_CODE_BLOCK,
      children: [{ type: ELEMENT_CODE_LINE }],
    });
  });

  it('inserts at block level', () => {
    insertCodeBlockBelow(editor, [0, 0]);
    expect(editor.children).toHaveLength(2);
  });

  describe('with the select option', () => {
    it('selects the code line inside the new code block', () => {
      insertCodeBlockBelow(editor, [0], true);
      expect(editor.selection?.anchor.path?.slice(0, 2)).toEqual([1, 0]);
    });
  });
});

describe('insertCodeBlockBelowOrReplace', () => {
  it('replaces the block if empty', () => {
    editor.children = [{ type: ELEMENT_PARAGRAPH, children: [{ text: '' }] }];
    insertCodeBlockBelowOrReplace(editor, [0]);
    expect(editor.children).toHaveLength(1);
    expect(editor.children[0]).toHaveProperty('type', ELEMENT_CODE_BLOCK);
  });
  it('inserts below the block if not empty', () => {
    editor.children = [
      { type: ELEMENT_PARAGRAPH, children: [{ text: 'text' }] },
    ];
    insertCodeBlockBelowOrReplace(editor, [0]);
    expect(editor.children).toHaveLength(2);
  });
});

describe('isLastLineOfCodeBlock', () => {
  beforeEach(() => {
    // Note that isLastLineOfCodeBlock uses ReactEditor.findNode() which requires actual React
    // components to be mounted for it to work.
    render(
      <Plate
        editor={editor}
        initialValue={[
          {
            type: ELEMENT_CODE_BLOCK,
            children: [
              { type: ELEMENT_CODE_LINE, children: [{ text: '0' }] },
              { type: ELEMENT_CODE_LINE, children: [{ text: '1' }] },
            ],
          },
        ]}
      />
    );
  });

  it('returns true when code_line is the last one in the code_block', () => {
    expect(isLastLineOfCodeBlock(editor, editor.children[0].children[1])).toBe(
      true
    );
  });

  it('returns false when code_line is not the last one in the code_block', () => {
    expect(isLastLineOfCodeBlock(editor, editor.children[0].children[0])).toBe(
      false
    );
  });

  it('returns false when code_line is not on the state', () => {
    expect(
      isLastLineOfCodeBlock(editor, {
        type: ELEMENT_CODE_LINE,
        children: [{ text: '' }],
      })
    ).toBe(false);
  });
});
