import {
  ELEMENT_TABLE_COLUMN_FORMULA,
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import { insertSmartRef } from './insertSmartRef';

jest.mock('nanoid', () => ({ nanoid: () => 'randomId' }));

it('can insert a smart ref', () => {
  const ref = insertSmartRef(ELEMENT_CODE_LINE, 'block-id');

  expect(ref).toMatchInlineSnapshot(`
    Array [
      Object {
        "text": " ",
      },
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
      Object {
        "text": " ",
      },
    ]
  `);
});

it('can insert a smart ref into table formula', () => {
  const ref = insertSmartRef(ELEMENT_TABLE_COLUMN_FORMULA, 'block-id');

  expect(ref).toMatchInlineSnapshot(`
    Array [
      Object {
        "text": " ",
      },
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
      Object {
        "text": " ",
      },
    ]
  `);
});

it('can insert a magic number into a paragraph', () => {
  const newNodes = insertSmartRef(ELEMENT_PARAGRAPH, 'block-id');

  expect(newNodes).toMatchInlineSnapshot(`
    Array [
      Object {
        "magicnumberz": true,
        "text": "exprRef_block_id",
      },
    ]
  `);
});

it('adds + if it will parse to something good', () => {
  const newNodes = insertSmartRef(ELEMENT_CODE_LINE, 'block-id', '1');

  expect(newNodes).toMatchInlineSnapshot(`
    Array [
      Object {
        "text": " + ",
      },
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
      Object {
        "text": " ",
      },
    ]
  `);
});
