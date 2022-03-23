import { Computer } from '@decipad/language';
import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { Node } from 'slate';
import { expressionFromEditorNodes } from '.';

it('turns an editor node into an expression', () => {
  expect(
    expressionFromEditorNodes(new Computer(), [
      { type: ELEMENT_CODE_LINE, children: [{ text: '123 bananas' }] } as Node,
    ])
  ).toMatchInlineSnapshot(`
    Object {
      "error": undefined,
      "expression": Object {
        "args": Array [
          Object {
            "args": Array [
              "*",
            ],
            "end": Object {
              "char": undefined,
              "column": NaN,
              "line": -1,
            },
            "start": Object {
              "char": undefined,
              "column": NaN,
              "line": -1,
            },
            "type": "funcref",
          },
          Object {
            "args": Array [
              Object {
                "args": Array [
                  "number",
                  Object {
                    "d": 1n,
                    "n": 123n,
                    "s": 1n,
                  },
                ],
                "end": Object {
                  "char": 2,
                  "column": 3,
                  "line": 1,
                },
                "start": Object {
                  "char": 0,
                  "column": 1,
                  "line": 1,
                },
                "type": "literal",
              },
              Object {
                "args": Array [
                  "bananas",
                ],
                "end": Object {
                  "char": 10,
                  "column": 11,
                  "line": 1,
                },
                "start": Object {
                  "char": 4,
                  "column": 5,
                  "line": 1,
                },
                "type": "ref",
              },
            ],
            "end": Object {
              "char": 10,
              "column": 11,
              "line": 1,
            },
            "start": Object {
              "char": 0,
              "column": 1,
              "line": 1,
            },
            "type": "argument-list",
          },
        ],
        "end": Object {
          "char": 10,
          "column": 11,
          "line": 1,
        },
        "start": Object {
          "char": 0,
          "column": 1,
          "line": 1,
        },
        "type": "function-call",
      },
      "source": "123 bananas",
    }
  `);
});
