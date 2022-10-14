import {
  createTPlateEditor,
  ELEMENT_TABLE_COLUMN_FORMULA,
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
  MyEditor,
  ELEMENT_H1,
} from '@decipad/editor-types';
import { insertSmartRef } from './onDropSmartRef';

let editor: MyEditor;
beforeEach(() => {
  editor = createTPlateEditor({
    plugins: [],
  });
});

jest.mock('nanoid', () => ({ nanoid: () => 'randomId' }));

it('can insert a smart ref', () => {
  insertSmartRef(editor, ELEMENT_CODE_LINE, 'block-id');

  expect(editor.children).toMatchInlineSnapshot(`
    Array [
      Object {
        "blockId": "block-id",
        "children": Array [
          Object {
            "text": "",
          },
        ],
        "id": "randomId",
        "type": "smart-ref",
      },
    ]
  `);
});

it('can insert a smart ref into table formula', () => {
  insertSmartRef(editor, ELEMENT_TABLE_COLUMN_FORMULA, 'block-id');

  expect(editor.children).toMatchInlineSnapshot(`
    Array [
      Object {
        "blockId": "block-id",
        "children": Array [
          Object {
            "text": "",
          },
        ],
        "id": "randomId",
        "type": "smart-ref",
      },
    ]
  `);
});

it('can insert a magic number into a paragraph', () => {
  editor.children = [
    { id: 'h1', type: ELEMENT_H1, children: [{ text: '' }] },
    { id: 'p', type: ELEMENT_PARAGRAPH, children: [{ text: '' }] },
  ];
  insertSmartRef(editor, ELEMENT_PARAGRAPH, 'block-id');

  expect(editor.children.slice(1)).toMatchInlineSnapshot(`
    Array [
      Object {
        "children": Array [
          Object {
            "magicnumberz": true,
            "text": "exprRef_block_id",
          },
        ],
        "id": "p",
        "type": "p",
      },
    ]
  `);
});
