import { createEditorPlugins, SPEditor } from '@udecode/plate';
import { hasLayoutParent } from './layout';
import { ELEMENT_COLUMNS, ELEMENT_PARAGRAPH } from '../elements';

let editor: SPEditor;
beforeEach(() => {
  editor = createEditorPlugins();
  editor.children = [
    { type: ELEMENT_PARAGRAPH, children: [{ text: '' }] },
    {
      type: ELEMENT_COLUMNS,
      children: [{ text: '' }],
    },
  ];
});

describe('hasLayoutParent', () => {
  it('returns false if there is no layout element as parent', () => {
    expect(hasLayoutParent(editor, [0])).toBe(false);
  });

  it('returns true if it finds a parent layout element', () => {
    expect(hasLayoutParent(editor, [1, 0])).toBe(true);
  });
});
