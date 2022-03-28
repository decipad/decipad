import {
  ELEMENT_TABLE,
  ELEMENT_TR,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import { createPlateEditor, TElement } from '@udecode/plate';
import { Editor } from 'slate';
import { createNormalizeTablesPlugin } from './createNormalizeTablesPlugin';

let editor: Editor;
beforeEach(() => {
  editor = createPlateEditor({
    plugins: [createNormalizeTablesPlugin()],
  });
});

it('normalizes empty table', () => {
  editor.children = [
    {
      type: ELEMENT_TABLE,
      children: [],
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect(editor.children).toMatchObject([
    {
      type: 'table',
      children: [
        {
          type: 'tr',
          children: [
            {
              type: 'th',
              cellType: {
                kind: 'string',
              },
            },
          ],
        },
      ],
    },
  ]);
});

it('inserts tds and ths if needed', () => {
  editor.children = [
    {
      type: ELEMENT_TABLE,
      children: [
        {
          type: ELEMENT_TR,
          children: [],
        },
        {
          type: ELEMENT_TR,
          children: [],
        },
      ],
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });
  expect(editor.children).toMatchObject([
    {
      children: [
        {
          type: 'tr',
          children: [
            {
              type: 'th',
              cellType: {
                kind: 'string',
              },
            },
          ],
        },
        {
          children: [
            {
              type: 'td',
            },
          ],
          type: 'tr',
        },
      ],
      type: 'table',
    },
  ]);
});

it('normalizes strange types of nodes inside a table', () => {
  editor.children = [
    {
      type: ELEMENT_TABLE,
      children: [
        {
          type: ELEMENT_PARAGRAPH,
          children: [],
        },
        {
          type: ELEMENT_PARAGRAPH,
          children: [],
        },
      ],
    } as TElement,
  ];
  Editor.normalize(editor, { force: true });

  expect(editor.children).toMatchObject([
    {
      children: [
        {
          type: 'tr',
          children: [
            {
              type: 'th',
              cellType: {
                kind: 'string',
              },
            },
          ],
        },
        {
          children: [
            {
              type: 'td',
            },
          ],
          type: 'tr',
        },
      ],
      type: 'table',
    },
  ]);
});
