import {
  AnnotatedSentence,
  AnnotatedToken,
  annotateTokens,
  findInlineVariables,
  InlineVarPatternDispatch,
  matchPattern,
  numberToken,
  PatternMatch,
  PatternMatchResults,
  tagNumber,
  tagUnit,
  tagVariable,
  TextMatch,
  tokenMatches,
  tokenRange,
  TypeMatch,
  WildcardMatch,
} from './annotate';

describe('tagNumber', () => {
  it('does nothing if input has no digits', () => {
    const tr = {
      offset: 0,
      length: 5,
      text: 'hello',
    };
    expect(tagNumber(tr)).toMatchInlineSnapshot(`
      Object {
        "length": 5,
        "offset": 0,
        "text": "hello",
      }
    `);
  });

  it('adds annotation if input is number or has digits', () => {
    const tr = {
      offset: 0,
      length: 4,
      text: '5000',
    };
    expect(tagNumber(tr)).toMatchInlineSnapshot(`
      Object {
        "annotation": Object {
          "confidence": 1,
          "type": "number",
        },
        "length": 4,
        "offset": 0,
        "text": "5000",
      }
    `);

    const tr2 = {
      offset: 0,
      length: 4,
      text: 'a5000z',
    };

    expect(tagNumber(tr2)).toMatchInlineSnapshot(`
      Object {
        "annotation": Object {
          "confidence": 1,
          "type": "number",
        },
        "length": 4,
        "offset": 0,
        "text": "a5000z",
      }
    `);
  });
});

describe('tagUnit', () => {
  it('does nothing if input is not a unit', () => {
    const tr = {
      offset: 0,
      length: 14,
      text: 'thisisnotaunit',
    };
    expect(tagUnit(tr, new Set())).toMatchInlineSnapshot(`
      Object {
        "length": 14,
        "offset": 0,
        "text": "thisisnotaunit",
      }
    `);
  });

  it('adds annotation if input is a built-in unit', () => {
    const tr = {
      offset: 0,
      length: 6,
      text: 'second',
    };
    expect(tagUnit(tr, new Set())).toMatchInlineSnapshot(`
      Object {
        "annotation": Object {
          "confidence": 1,
          "type": "unit",
          "unit": Object {
            "baseQuantity": "second",
            "baseSuperQuantity": "second",
            "exp": Object {
              "d": 1n,
              "n": 1n,
              "s": 1n,
            },
            "hasNoSpaceBetweenUnitAndNumber": undefined,
            "isPrefix": undefined,
            "known": true,
            "multiplier": Object {
              "d": 1n,
              "n": 1n,
              "s": 1n,
            },
            "thousandsSeparator": ",",
            "unit": "second",
          },
        },
        "length": 6,
        "offset": 0,
        "text": "second",
      }
    `);
  });

  it('adds annotation if input is a unit defined by the user ', () => {
    const tr = {
      offset: 0,
      length: 6,
      text: 'rabelz',
    };
    expect(tagUnit(tr, new Set(['rabelz']))).toMatchInlineSnapshot(`
      Object {
        "annotation": Object {
          "confidence": 1,
          "type": "unit",
          "unit": Object {
            "exp": Object {
              "d": 1n,
              "n": 1n,
              "s": 1n,
            },
            "known": false,
            "multiplier": Object {
              "d": 1n,
              "n": 1n,
              "s": 1n,
            },
            "unit": "rabelz",
          },
        },
        "length": 6,
        "offset": 0,
        "text": "rabelz",
      }
    `);
  });
});

describe('tagVariable', () => {
  it('does nothing if token is not a variable', () => {
    const tr = {
      offset: 0,
      length: 6,
      text: 'thisisnotavariable',
    };
    expect(tagVariable(tr, new Set())).toMatchInlineSnapshot(`
      Object {
        "length": 6,
        "offset": 0,
        "text": "thisisnotavariable",
      }
    `);
  });

  it('adds annotation if input matches a variable name', () => {
    const tr = {
      offset: 0,
      length: 6,
      text: 'MyVar',
    };
    expect(tagVariable(tr, new Set(['MyVar']))).toMatchInlineSnapshot(`
      Object {
        "annotation": Object {
          "confidence": 1,
          "type": "number",
        },
        "length": 6,
        "offset": 0,
        "text": "MyVar",
      }
    `);
  });
});

it('annotateTokens annotates tokens', () => {
  const s = {
    paragraphPath: [0],
    offset: 0,
    length: 0,
    text: 'My income is 40 000 $',
  };
  expect(annotateTokens(s, new Set())).toMatchInlineSnapshot(`
    Object {
      "length": 0,
      "offset": 0,
      "paragraphPath": Array [
        0,
      ],
      "text": "My income is 40 000 $",
      "tokens": Array [
        Object {
          "length": 2,
          "offset": 0,
          "text": "My",
        },
        Object {
          "length": 6,
          "offset": 3,
          "text": "income",
        },
        Object {
          "length": 2,
          "offset": 10,
          "text": "is",
        },
        Object {
          "annotation": Object {
            "confidence": 1,
            "type": "number",
          },
          "length": 6,
          "offset": 13,
          "text": "40 000",
        },
        Object {
          "annotation": Object {
            "confidence": 1,
            "type": "unit",
            "unit": Object {
              "baseQuantity": "USD",
              "baseSuperQuantity": "currency",
              "exp": Object {
                "d": 1n,
                "n": 1n,
                "s": 1n,
              },
              "hasNoSpaceBetweenUnitAndNumber": true,
              "isPrefix": true,
              "known": true,
              "multiplier": Object {
                "d": 1n,
                "n": 1n,
                "s": 1n,
              },
              "thousandsSeparator": ",",
              "unit": "$",
            },
          },
          "length": 1,
          "offset": 20,
          "text": "$",
        },
      ],
    }
  `);
});

describe('tokenMatches', () => {
  it('returns true if it matches a regex in text token', () => {
    const t: AnnotatedToken = { offset: 0, length: 5, text: 'hello' };
    const match: TextMatch = { type: 'text' as const, text: /ll/ };
    expect(tokenMatches(t, match)).toBeTruthy();
  });

  it('returns false if it does not match a regex in text token', () => {
    const t: AnnotatedToken = { offset: 0, length: 5, text: 'hello' };
    const match: TextMatch = { type: 'text' as const, text: /nomatch/ };
    expect(tokenMatches(t, match)).toBeFalsy();
  });

  it('returns true if it matches the type of a token', () => {
    const t: AnnotatedToken = {
      offset: 0,
      length: 2,
      text: '50',
      annotation: { confidence: 1, type: 'number' as const },
    };
    const match: TypeMatch = { type: 'type', tokenType: 'number' };
    expect(tokenMatches(t, match)).toBeTruthy();
  });

  it('returns false if it does not match the type of a token', () => {
    const t: AnnotatedToken = {
      offset: 0,
      length: 2,
      text: '50',
      annotation: { confidence: 1, type: 'number' as const },
    };
    const match: TypeMatch = { type: 'type', tokenType: 'unit' };
    expect(tokenMatches(t, match)).toBeFalsy();
  });

  it('returns true with a wildcard match', () => {
    const t: AnnotatedToken = {
      offset: 0,
      length: 0,
      text: '',
    };
    const match: WildcardMatch = { type: 'wildcard' };
    expect(tokenMatches(t, match)).toBeTruthy();
  });
});

it('matchPattern matches a pattern', () => {
  const s = {
    paragraphPath: [0],
    offset: 0,
    length: 0,
    text: 'My income is 40 000 $',
  };
  const as = annotateTokens(s, new Set());
  const p: PatternMatch = [
    { type: 'wildcard' },
    { type: 'text', text: /was|is|of/ },
    { type: 'type', tokenType: 'number' },
    { type: 'type', tokenType: 'unit' },
  ];
  expect(matchPattern(as, p)[0]).toHaveProperty('matched', true);
});

it('numberRange', () => {
  const t: AnnotatedToken = {
    offset: 0,
    length: 9,
    text: '12.345,67',
    annotation: { confidence: 1, type: 'number' as const },
  };

  const nt = numberToken(t);
  expect(nt.parsed).toMatchInlineSnapshot(`
    Object {
      "args": Array [
        "number",
        Object {
          "d": 100n,
          "n": 1234567n,
          "s": 1n,
        },
      ],
      "end": Object {
        "char": 7,
        "column": 8,
        "line": 1,
      },
      "start": Object {
        "char": 0,
        "column": 1,
        "line": 1,
      },
      "type": "literal",
    }
  `);
  expect(nt).toHaveProperty('normalized', '12345.67');
  expect(nt.separators).toMatchInlineSnapshot(`
    Object {
      "decimal": ",",
      "thousands": ".",
    }
  `);
});

it('findInlineVariables', () => {
  const s = {
    paragraphPath: [0],
    offset: 0,
    length: 0,
    text: 'My income is 40 000 $',
  };
  const as = annotateTokens(s, new Set());
  expect(
    findInlineVariables(as, {
      varNameIsNumberUnit: {
        pattern: [
          { type: 'wildcard' },
          { type: 'text', text: /was|is|of/ },
          { type: 'type', tokenType: 'number' },
          { type: 'type', tokenType: 'unit' },
        ],

        action: (s: PatternMatchResults) => ({
          type: 'inlineVariable',
          paragraphPath: s.paragraphPath,
          varType: 'number',
          name: tokenRange(s.tokens[0]),
          number: numberToken(s.tokens[2]),
          unit: tokenRange(s.tokens[3]),
        }),
      },
    })
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "name": Object {
          "length": 6,
          "offset": 3,
          "text": "income",
        },
        "number": Object {
          "length": 6,
          "normalized": "40000",
          "offset": 13,
          "original": "40 000",
          "parsed": Object {
            "args": Array [
              "number",
              Object {
                "d": 1n,
                "n": 40000n,
                "s": 1n,
              },
            ],
            "end": Object {
              "char": 4,
              "column": 5,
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
          "text": "40 000",
        },
        "paragraphPath": Array [
          0,
        ],
        "type": "inlineVariable",
        "unit": Object {
          "length": 1,
          "offset": 20,
          "text": "$",
        },
        "varType": "number",
      },
    ]
  `);
});
