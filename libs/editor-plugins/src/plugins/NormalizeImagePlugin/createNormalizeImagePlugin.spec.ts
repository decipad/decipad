import {
  Element,
  ELEMENT_IMAGE,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import { createPlateEditor, TElement } from '@udecode/plate';
import { Editor } from 'slate';
import { createNormalizeImagePlugin } from './createNormalizeImagePlugin';

let editor: Editor;
beforeEach(() => {
  editor = createPlateEditor({
    plugins: [createNormalizeImagePlugin()],
  });
});

it('is not a image without a url', () => {
  editor.children = [
    {
      type: ELEMENT_PARAGRAPH,
      children: [
        {
          type: ELEMENT_IMAGE,
          children: [{ text: 'text' }],
        },
      ],
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect(editor.children).toEqual([
    {
      type: ELEMENT_PARAGRAPH,
      children: [{ text: 'text' }],
    },
  ] as Element[]);
});
it('is not a image with empty text', () => {
  editor.children = [
    {
      type: ELEMENT_PARAGRAPH,
      children: [
        {
          type: ELEMENT_IMAGE,
          children: [{ text: '' }],
        },
      ],
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect(editor.children).toEqual([
    { type: ELEMENT_PARAGRAPH, children: [{ text: '' }] },
  ]);
});
it('extra properties get stripped', () => {
  editor.children = [
    {
      type: ELEMENT_IMAGE,
      id: '1',
      url: 'https://http.cat/100.jpg',
      alt: 'foo',
      desc: 'bar',
      children: [{ text: 'text' }],
      extra: true,
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect(editor.children).toEqual([
    {
      type: ELEMENT_IMAGE,
      id: '1',
      alt: 'foo',
      desc: 'bar',
      url: 'https://http.cat/100.jpg',
      children: expect.anything(),
    },
  ] as Element[]);
});
