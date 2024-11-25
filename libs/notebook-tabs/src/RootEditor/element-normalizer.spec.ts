import { vi, describe, it, expect } from 'vitest';
import { elementKindsToDefaults, normalizeElement } from './element-normalizer';
import {
  AnyElement,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_DATA_TAB_CHILDREN,
  ELEMENT_STRUCTURED_VARNAME,
} from '@decipad/editor-types';

vi.mock('nanoid', () => {
  return {
    nanoid: () => 'mocked-id',
  };
});

describe('element type map', () => {
  it('snapshots entire map', () => {
    expect(elementKindsToDefaults).toMatchInlineSnapshot(`
      {
        "data-tab-children": {
          "children": [
            {
              "children": [
                {
                  "text": "",
                },
              ],
              "id": "mocked-id",
              "type": "structured_varname",
            },
            {
              "children": [
                {
                  "text": "",
                },
              ],
              "id": "mocked-id",
              "type": "code_line_v2_code",
            },
          ],
          "id": "mocked-id",
          "type": "data-tab-children",
        },
      }
    `);
  });
});

describe('Default normalizer for every element', () => {
  it('inserts first missing node for single element', () => {
    expect(
      normalizeElement(ELEMENT_DATA_TAB_CHILDREN)([
        { type: ELEMENT_DATA_TAB_CHILDREN, children: [] } as any,
        [0],
      ])
    ).toMatchInlineSnapshot(`
      {
        "node": {
          "children": [
            {
              "text": "",
            },
          ],
          "id": "mocked-id",
          "type": "structured_varname",
        },
        "path": [
          0,
          0,
        ],
        "type": "insert_node",
      }
    `);
  });

  it('inserts first node if it is missing', () => {
    expect(
      normalizeElement(ELEMENT_DATA_TAB_CHILDREN)([
        {
          type: ELEMENT_DATA_TAB_CHILDREN,
          children: [
            { type: ELEMENT_CODE_LINE_V2_CODE, children: [{ text: 'code' }] },
          ],
        } as any,
        [0],
      ])
    ).toMatchInlineSnapshot(`
      {
        "node": {
          "children": [
            {
              "text": "",
            },
          ],
          "id": "mocked-id",
          "type": "structured_varname",
        },
        "path": [
          0,
          0,
        ],
        "type": "insert_node",
      }
    `);
  });

  it('removes extra nodes', () => {
    expect(
      normalizeElement(ELEMENT_DATA_TAB_CHILDREN)([
        {
          type: ELEMENT_DATA_TAB_CHILDREN,
          children: [
            {
              type: ELEMENT_STRUCTURED_VARNAME,
              children: [{ text: 'varname' }],
            },
            { type: ELEMENT_CODE_LINE_V2_CODE, children: [{ text: 'code' }] },
            {
              type: ELEMENT_CODE_LINE_V2_CODE,
              children: [{ text: 'extra-code' }],
            },
          ],
        } as any,
        [0],
      ])
    ).toMatchInlineSnapshot(`
      {
        "node": {
          "children": [
            {
              "text": "extra-code",
            },
          ],
          "type": "code_line_v2_code",
        },
        "path": [
          0,
          2,
        ],
        "type": "remove_node",
      }
    `);
  });
});

