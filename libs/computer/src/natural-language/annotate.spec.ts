import {
  AnnotatedSentence,
  annotateTokens,
  InlineVarPatternDispatch,
  matchPattern,
  numberToken,
  PatternMatch,
  PatternMatchResults,
  tagNumber,
  tagUnit,
  tagVariable,
  tokenRange,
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
