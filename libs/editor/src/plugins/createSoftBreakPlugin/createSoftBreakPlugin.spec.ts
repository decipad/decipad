import {
  createEditorPlugins,
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  TNode,
} from '@udecode/plate';
import { createSoftBreakPlugin } from './createSoftBreakPlugin';

const getNewEditorState = () => [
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

describe('code lines', () => {
  it('soft breaks inside brackets', () => {
    const editor = createEditorPlugins();
    editor.children = getNewEditorState();
    editor.selection = {
      anchor: { path: [0, 0, 0], offset: 7 },
      focus: { path: [0, 0, 0], offset: 7 },
    };

    const event = new KeyboardEvent('keydown', {
      key: 'enter',
      cancelable: true,
    });
    // @ts-expect-error DOM KeyboardEvent vs React event
    createSoftBreakPlugin().onKeyDown(editor)(event);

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
    editor.children = getNewEditorState();
    editor.selection = {
      anchor: { path: [0, 0, 0], offset: 9 },
      focus: { path: [0, 0, 0], offset: 9 },
    };

    const event = new KeyboardEvent('keydown', {
      key: 'enter',
      cancelable: true,
    });
    // @ts-expect-error DOM KeyboardEvent vs React event
    createSoftBreakPlugin().onKeyDown(editor)(event);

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

  describe('selecting text', () => {
    it('soft breaks inside brackets', () => {
      const editor = createEditorPlugins();
      editor.children = getNewEditorState();
      editor.selection = {
        anchor: { path: [0, 0, 0], offset: 4 },
        focus: { path: [0, 0, 0], offset: 7 },
      };

      const event = new KeyboardEvent('keydown', {
        key: 'enter',
        cancelable: true,
      });
      // @ts-expect-error DOM KeyboardEvent vs React event
      createSoftBreakPlugin().onKeyDown(editor)(event);
      const forwardSelection = editor.children;

      editor.children = getNewEditorState();
      editor.selection = {
        anchor: { path: [0, 0, 0], offset: 7 },
        focus: { path: [0, 0, 0], offset: 4 },
      };

      // @ts-expect-error DOM KeyboardEvent vs React event
      createSoftBreakPlugin().onKeyDown(editor)(event);
      const backwardSelection = editor.children;

      expect(forwardSelection).toEqual(backwardSelection);
      expect(editor.children).toMatchInlineSnapshot(`
        Array [
          Object {
            "children": Array [
              Object {
                "children": Array [
                  Object {
                    "text": "[1, 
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

    it('does not soft break when selecting brackets', () => {
      const editor = createEditorPlugins();
      editor.children = getNewEditorState();

      editor.selection = {
        anchor: { path: [0, 0, 0], offset: 5 },
        focus: { path: [0, 0, 0], offset: 9 },
      };

      const event = new KeyboardEvent('keydown', {
        key: 'enter',
        cancelable: true,
      });
      // @ts-expect-error DOM KeyboardEvent vs React event
      createSoftBreakPlugin().onKeyDown(editor)(event);

      expect(editor.children).toMatchInlineSnapshot(`
        Array [
          Object {
            "children": Array [
              Object {
                "children": Array [
                  Object {
                    "text": "[1, 2
        ",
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
});
