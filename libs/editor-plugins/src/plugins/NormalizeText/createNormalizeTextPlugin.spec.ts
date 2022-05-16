import { ELEMENT_PARAGRAPH, MARK_BOLD } from '@decipad/editor-types';
import {
  createPlateEditor,
  normalizeEditor,
  TDescendant,
  TEditor,
  Value,
} from '@udecode/plate';
import { createNormalizeTextPlugin } from './createNormalizeTextPlugin';

let editor: TEditor<Value>;
beforeEach(() => {
  editor = createPlateEditor({
    plugins: [createNormalizeTextPlugin()],
  });
});

it('allows rich text marks on text', () => {
  editor.children = [
    {
      type: ELEMENT_PARAGRAPH,
      children: [{ text: 'text', [MARK_BOLD]: true }],
    },
  ] as TDescendant[];
  normalizeEditor(editor, { force: true });
  expect(editor.children).toEqual([
    expect.objectContaining({
      children: [
        {
          text: 'text',
          [MARK_BOLD]: true,
        },
      ],
    }),
  ]);
});

it('forbids unknown marks on text', () => {
  editor.children = [
    {
      type: ELEMENT_PARAGRAPH,
      children: [{ text: 'text', bs: true }],
    },
  ] as TDescendant[];
  normalizeEditor(editor, { force: true });
  expect(editor.children).toEqual([
    expect.objectContaining({
      children: [{ text: 'text' }],
    }),
  ]);
});
