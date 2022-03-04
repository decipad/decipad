import { createEditorPlugins, TElement } from '@udecode/plate';
import { Editor } from 'slate';
import { createLayoutColumnsPlugin } from './createLayoutColumnsPlugin';
import { ELEMENT_PARAGRAPH, ELEMENT_COLUMNS } from '../../elements';

let editor: Editor;
beforeEach(() => {
  editor = createEditorPlugins({
    plugins: [createLayoutColumnsPlugin()],
  });
});

it('wraps text into paragraphs', () => {
  editor.children = [
    {
      type: ELEMENT_COLUMNS,
      children: [{ text: '' }],
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect((editor.children[0] as TElement).children[0]).toEqual({
    type: ELEMENT_PARAGRAPH,
    children: [{ text: '' }],
  });
});

it('wraps forces a minimum of 2 columns', () => {
  editor.children = [
    {
      type: ELEMENT_COLUMNS,
      children: [
        {
          type: ELEMENT_COLUMNS,
          children: [{ text: '' }],
        },
      ],
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect((editor.children[0] as TElement).children).toHaveLength(2);
});
