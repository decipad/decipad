import { Computer, parseOneExpression, TextRange } from '@decipad/computer';

import {
  decorateParagraph,
  formatParsedNumber,
  inlineVarsToDecorations,
  inlineVarToRange,
} from './decorateInlineVariables';

describe('formatParsedNumber', () => {
  it('format a simple number', () => {
    const parsed = parseOneExpression('40000');
    expect(formatParsedNumber(parsed, new Computer())).toBe('40,000');
  });

  it('format a fraction', () => {
    const parsed = parseOneExpression('1/5');
    expect(formatParsedNumber(parsed, new Computer())).toBe('0.2');
  });
});

it('inlineVarToRange', () => {
  const pp = [0];
  const range: TextRange = {
    offset: 0,
    length: 5,
    text: '40 000',
  };
  expect(inlineVarToRange(pp, range)).toMatchInlineSnapshot(`
    Object {
      "anchor": Object {
        "offset": 0,
        "path": Array [
          0,
        ],
      },
      "focus": Object {
        "offset": 5,
        "path": Array [
          0,
        ],
      },
    }
  `);
});

describe('decorateParagraph', () => {
  it('', () => {
    const p = {
      text: 'My income is 4 000 $',
      path: [0],
    };
    expect(decorateParagraph(p, new Computer())).toMatchInlineSnapshot(`
      Array [
        Object {
          "anchor": Object {
            "offset": 3,
            "path": Array [
              0,
            ],
          },
          "decorate_inline_variable": true,
          "focus": Object {
            "offset": 9,
            "path": Array [
              0,
            ],
          },
          "type": "name",
        },
        Object {
          "anchor": Object {
            "offset": 13,
            "path": Array [
              0,
            ],
          },
          "decorate_inline_variable": true,
          "focus": Object {
            "offset": 18,
            "path": Array [
              0,
            ],
          },
          "formatted": "4,000",
          "length": 5,
          "normalized": "4000",
          "offset": 13,
          "original": "4 000",
          "parsed": Object {
            "args": Array [
              "number",
              Object {
                "d": 1n,
                "n": 4000n,
                "s": 1n,
              },
            ],
            "end": Object {
              "char": 3,
              "column": 4,
              "line": 1,
            },
            "start": Object {
              "char": 0,
              "column": 1,
              "line": 1,
            },
            "type": "literal",
          },
          "separators": Object {
            "thousands": " ",
          },
          "text": "4 000",
          "type": "number",
        },
        Object {
          "anchor": Object {
            "offset": 19,
            "path": Array [
              0,
            ],
          },
          "decorate_inline_variable": true,
          "focus": Object {
            "offset": 20,
            "path": Array [
              0,
            ],
          },
          "type": "unit",
        },
      ]
    `);
  });
});
