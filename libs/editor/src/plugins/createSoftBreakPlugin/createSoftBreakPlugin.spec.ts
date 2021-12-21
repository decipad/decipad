import {
  createEditorPlugins,
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  TNode,
} from '@udecode/plate';
import { createSoftBreakPlugin } from './createSoftBreakPlugin';

describe('code lines', () => {
  it('soft breaks inside brackets', () => {
    const editor = createEditorPlugins();
    editor.children = [
      {
        type: ELEMENT_CODE_BLOCK,
        children: [
          {
            type: ELEMENT_CODE_LINE,
            children: [
              {
                text: '[1, 2, 3]',
              },
            ],
          } as TNode,
        ],
      },
    ];

    editor.selection = {
      anchor: { path: [0, 0, 0], offset: 7 },
      focus: { path: [0, 0, 0], offset: 7 },
    };

    // @ts-expect-error mocked KeyboardEvent
    createSoftBreakPlugin().onKeyDown(editor)({
      which: 13,
      cancelable: true,
      preventDefault: () => null,
    });

    expect(editor.children).toMatchInlineSnapshot(`
      Array [
        Object {
          "children": Array [
            Object {
              "children": Array [
                Object {
                  "text": "[1, 2, 
      3]",
                },
              ],
              "type": "code_line",
            },
          ],
          "type": "code_block",
        },
      ]
  `);
  });

  it('does not soft break outside brackets', () => {
    const editor = createEditorPlugins();
    editor.children = [
      {
        type: ELEMENT_CODE_BLOCK,
        children: [
          {
            type: ELEMENT_CODE_LINE,
            children: [
              {
                text: '[1, 2, 3]',
              },
            ],
          } as TNode,
        ],
      },
    ];

    editor.selection = {
      anchor: { path: [0, 0, 0], offset: 9 },
      focus: { path: [0, 0, 0], offset: 9 },
    };

    // @ts-expect-error mocked KeyboardEvent
    createSoftBreakPlugin().onKeyDown(editor)({
      which: 13,
      cancelable: true,
      preventDefault: () => null,
    });

    expect(editor.children).toMatchInlineSnapshot(`
      Array [
        Object {
          "children": Array [
            Object {
              "children": Array [
                Object {
                  "text": "[1, 2, 3]",
                },
              ],
              "type": "code_line",
            },
          ],
          "type": "code_block",
        },
      ]
  `);
  });
});
