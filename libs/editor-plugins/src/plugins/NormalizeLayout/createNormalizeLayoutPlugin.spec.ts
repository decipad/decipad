import type { TEditor } from '@udecode/plate-common';
import { normalizeEditor } from '@udecode/plate-common';
import type { LayoutElement } from '@decipad/editor-types';
import {
  createMyPlateEditor,
  ELEMENT_LAYOUT,
  ELEMENT_PARAGRAPH,
  ELEMENT_TABLE,
} from '@decipad/editor-types';
import { insertNodes } from '@decipad/editor-utils';
import { createNormalizeLayoutPlugin } from './createNormalizeLayoutPlugin';

let editor: TEditor;
beforeEach(() => {
  editor = createMyPlateEditor({
    plugins: [createNormalizeLayoutPlugin()],
  });
});

it('cannot be empty', () => {
  editor.children = [
    {
      type: ELEMENT_LAYOUT,
      children: [],
    },
  ];
  normalizeEditor(editor, { force: true });
  expect(editor.children).toHaveLength(0);
});

it('can contain any number of elements', () => {
  editor.children = [
    {
      type: ELEMENT_LAYOUT,
      children: [{ type: ELEMENT_PARAGRAPH, children: [{ text: 'First' }] }],
    },
  ];

  normalizeEditor(editor, { force: true });

  expect(editor.children).toHaveLength(1);
  expect(editor.children[0]).toHaveProperty('type', ELEMENT_LAYOUT);
  expect((editor.children[0] as LayoutElement).children).toHaveLength(1);

  insertNodes(
    editor,
    [
      {
        type: ELEMENT_PARAGRAPH,
        children: [{ text: 'Second' }],
      },
    ],
    { at: [0, 1] }
  );

  normalizeEditor(editor, { force: true });

  expect(editor.children).toHaveLength(1);
  expect(editor.children[0]).toHaveProperty('type', ELEMENT_LAYOUT);
  expect((editor.children[0] as LayoutElement).children).toHaveLength(2);

  insertNodes(
    editor,
    [
      {
        type: ELEMENT_PARAGRAPH,
        children: [{ text: '' }],
      },
    ],
    { at: [0, 2] }
  );

  normalizeEditor(editor, { force: true });

  expect(editor.children).toHaveLength(1);
  expect(editor.children[0]).toHaveProperty('type', ELEMENT_LAYOUT);
  expect((editor.children[0] as LayoutElement).children).toHaveLength(3);
});

it('cannot contain tables', () => {
  editor.children = [
    {
      type: ELEMENT_LAYOUT,
      children: [{ type: ELEMENT_TABLE, children: [{ text: '' }] }],
    },
  ];
  normalizeEditor(editor, { force: true });
  expect(editor.children).toHaveLength(1);
  expect(editor.children[0]).toHaveProperty('type', ELEMENT_TABLE);
});
