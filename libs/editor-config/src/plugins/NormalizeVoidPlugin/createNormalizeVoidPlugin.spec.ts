import {
  Element,
  ELEMENT_FETCH,
  ELEMENT_INPUT,
  ELEMENT_TABLE_INPUT,
} from '@decipad/editor-types';
import { createEditorPlugins, TElement } from '@udecode/plate';
import { Editor } from 'slate';
import { createNormalizeVoidPlugin } from './createNormalizeVoidPlugin';

let editor: Editor;
beforeEach(() => {
  editor = createEditorPlugins({
    plugins: [createNormalizeVoidPlugin()],
  });
});

it('does not allow extra properties on a table input', () => {
  editor.children = [
    {
      type: ELEMENT_TABLE_INPUT,
      id: '42',
      children: [{ text: '' }],
      tableData: { variableName: 'table', columns: [] },
      extra: true,
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect(editor.children).toEqual([
    {
      type: ELEMENT_TABLE_INPUT,
      id: '42',
      children: [{ text: '' }],
      tableData: { variableName: 'table', columns: [] },
    },
  ] as Element[]);
});

it('does not allow extra properties on a fetch element', () => {
  editor.children = [
    {
      type: ELEMENT_FETCH,
      id: '42',
      children: [{ text: '' }],
      'data-href': 'https://example.com',
      extra: true,
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect(editor.children).toEqual([
    {
      type: ELEMENT_FETCH,
      id: '42',
      children: [{ text: '' }],
      'data-href': 'https://example.com',
    },
  ] as Element[]);
});

it('does not allow extra properties on an input element', () => {
  editor.children = [
    {
      type: ELEMENT_INPUT,
      id: '42',
      children: [{ text: '' }],
      variableName: 'hello',
      value: 'there',
      extra: true,
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect(editor.children).toEqual([
    {
      type: ELEMENT_INPUT,
      id: '42',
      children: [{ text: '' }],
      variableName: 'hello',
      value: 'there',
    },
  ] as Element[]);
});

describe.each([ELEMENT_TABLE_INPUT, ELEMENT_FETCH, ELEMENT_INPUT])(
  'a %s void element',
  (type) => {
    it('cannot have element children', () => {
      editor.children = [
        {
          type,
          children: [{ type: 'element', children: [{ text: '' }] }],
        } as TElement,
      ];
      Editor.normalize(editor, { force: true });
      expect(editor.children).toEqual([
        {
          type,
          children: [{ text: '' }],
        },
      ] as Element[]);
    });

    it('cannot have non-empty text', () => {
      editor.children = [
        {
          type,
          children: [{ text: 'text' }],
        } as TElement,
      ];
      Editor.normalize(editor, { force: true });
      expect(editor.children).toEqual([
        {
          type,
          children: [{ text: '' }],
        },
      ] as Element[]);
    });
  }
);
