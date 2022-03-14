import {
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import { mockConsoleError } from '@decipad/testutils';
import { createEditorPlugins, SPEditor, TElement } from '@udecode/plate';
import {
  insertCodeBlockBelow,
  insertCodeBlockBelowOrReplace,
  isInLastLineOfCodeBlock,
} from './codeBlock';

let editor: SPEditor;
beforeEach(() => {
  editor = createEditorPlugins();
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

describe('isInLastLineOfCodeBlock', () => {
  mockConsoleError();

  beforeEach(() => {
    editor.children = [
      {
        type: ELEMENT_CODE_BLOCK,
        children: [
          { type: ELEMENT_CODE_LINE, children: [{ text: '0' }] },
          { type: ELEMENT_CODE_LINE, children: [{ text: '1' }] },
        ],
      } as TElement,
    ];
  });

  it('returns true for the path of the last code line in the block', () => {
    expect(isInLastLineOfCodeBlock(editor, [0, 1])).toBe(true);
  });

  it('returns true for a path inside the last code line in the block', () => {
    expect(isInLastLineOfCodeBlock(editor, [0, 1, 0])).toBe(true);
  });

  it('returns false for the path of another code line in the block', () => {
    expect(isInLastLineOfCodeBlock(editor, [0, 0])).toBe(false);
  });

  it('throws for a path that is not inside a code block', () => {
    expect(() => isInLastLineOfCodeBlock(editor, [0])).toThrow(/block/i);
  });
});
