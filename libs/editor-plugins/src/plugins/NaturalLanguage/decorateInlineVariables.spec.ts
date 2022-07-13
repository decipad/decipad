import { Computer, parseOneExpression, TextRange } from '@decipad/computer';
import { DECORATE_INLINE_VARIABLE } from '@decipad/editor-types';

import {
  decorateParagraph,
  decorationsOverlap,
  formatParsedNumber,
  inlineVarToRange,
  RangeWithInlineVariable,
  removeOverlappingRanges,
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
  it('generates decorations for a paragraph', () => {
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

describe('decorationsOverlap', () => {
  it('returns true if decorations overlap', () => {
    const d1: RangeWithInlineVariable = {
      anchor: { path: [0], offset: 10 },
      focus: { path: [0], offset: 20 },
      type: 'unit',
      [DECORATE_INLINE_VARIABLE]: true,
    };
    const d2: RangeWithInlineVariable = {
      anchor: { path: [0], offset: 15 },
      focus: { path: [0], offset: 30 },
      type: 'unit',
      [DECORATE_INLINE_VARIABLE]: true,
    };
    expect(decorationsOverlap(d1, d2)).toBeTruthy();
  });

  it('returns false if decorations do not overlap', () => {
    const d0: RangeWithInlineVariable = {
      anchor: { path: [0], offset: 1 },
      focus: { path: [0], offset: 3 },
      type: 'unit',
      [DECORATE_INLINE_VARIABLE]: true,
    };
    const d1: RangeWithInlineVariable = {
      anchor: { path: [0], offset: 10 },
      focus: { path: [0], offset: 20 },
      type: 'unit',
      [DECORATE_INLINE_VARIABLE]: true,
    };
    const d2: RangeWithInlineVariable = {
      anchor: { path: [0], offset: 25 },
      focus: { path: [0], offset: 35 },
      type: 'unit',
      [DECORATE_INLINE_VARIABLE]: true,
    };
    expect(decorationsOverlap(d0, d1)).toBeFalsy();
    expect(decorationsOverlap(d1, d2)).toBeFalsy();
  });
});

describe('removeOverlappingRanges', () => {
  it('removes overlapping ranges', () => {
    const decs: RangeWithInlineVariable[] = [
      {
        anchor: { path: [0], offset: 0 },
        focus: { path: [0], offset: 20 },
        type: 'unit',
        [DECORATE_INLINE_VARIABLE]: true,
      },
      {
        anchor: { path: [0], offset: 4 },
        focus: { path: [0], offset: 18 },
        type: 'unit',
        [DECORATE_INLINE_VARIABLE]: true,
      },
      {
        anchor: { path: [0], offset: 18 },
        focus: { path: [0], offset: 30 },
        type: 'unit',
        [DECORATE_INLINE_VARIABLE]: true,
      },
      {
        anchor: { path: [0], offset: 21 },
        focus: { path: [0], offset: 27 },
        type: 'unit',
        [DECORATE_INLINE_VARIABLE]: true,
      },
      {
        anchor: { path: [0], offset: 1 },
        focus: { path: [0], offset: 3 },
        type: 'unit',
        [DECORATE_INLINE_VARIABLE]: true,
      },
    ];
    const nonOverlappingDecs = removeOverlappingRanges(decs);
    expect(nonOverlappingDecs).toHaveLength(2);
  });
});
