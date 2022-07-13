import {
  AnnotatedToken,
  annotateTokens,
  boostConfidence,
  confidenceBoostPatterns,
  findInlineVariables,
  matchPattern,
  numberToken,
  PatternMatch,
  tagNumber,
  tagUnit,
  tagVariable,
  TextMatch,
  tokenMatches,
  TypeMatch,
  varDefPatterns,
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
          "type": "variable",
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
  expect(annotateTokens(s, new Set(), new Set())).toMatchInlineSnapshot(`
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
  const as = annotateTokens(s, new Set(), new Set());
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

describe('findInlineVariables', () => {
  it('returns empty array if is finds nothing', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 11,
      text: 'no hay nada',
    };
    const as = annotateTokens(s, new Set(), new Set());
    const ivs = findInlineVariables(as, { x: varDefPatterns.number });
    expect(ivs).toHaveLength(0);
  });

  it('finds the "[NUMBER] [UNIT]" pattern', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: '3.123,00',
    };
    const as = annotateTokens(s, new Set(), new Set());
    const ivs = findInlineVariables(as, { x: varDefPatterns.number });
    expect(ivs[0]).toHaveProperty('varType', 'number');
    expect(ivs[0]).toHaveProperty('number.text', '3.123,00');
  });

  it('finds the "[NUMBER] [UNIT]" pattern', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: '50,3 seconds',
    };
    const as = annotateTokens(s, new Set(), new Set());
    const ivs = findInlineVariables(as, { x: varDefPatterns.numberUnit });
    expect(ivs[0]).toHaveProperty('varType', 'number');
    expect(ivs[0]).toHaveProperty('number.text', '50,3');
    expect(ivs[0]).toHaveProperty('unit.text', 'seconds');
  });

  it('finds the "[NUMBER] [UNIT] of [VAR]" pattern', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: 'Add 3 km of sugar.',
    };
    const as = annotateTokens(s, new Set(), new Set());
    const ivs = findInlineVariables(as, {
      x: varDefPatterns.numberUnitOfVariable,
    });
    expect(ivs[0]).toHaveProperty('varType', 'number');
    expect(ivs[0]).toHaveProperty('number.text', '3');
    expect(ivs[0]).toHaveProperty('unit.text', 'km');
    expect(ivs[0]).toHaveProperty('name.text', 'sugar');
  });

  it('finds the "[VAR] is between [NUMBER] and [NUMBER] [UNIT]" pattern', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: 'The distance is between 3 and 6 km.',
    };
    const as = annotateTokens(s, new Set(), new Set());
    const ivs = findInlineVariables(as, {
      x: varDefPatterns.varNameIsBetweenNumbers,
    });
    expect(ivs[0]).toHaveProperty('varType', 'numberRange');
    expect(ivs[0]).toHaveProperty('lowerLimit.text', '3');
    expect(ivs[0]).toHaveProperty('upperLimit.text', '6');
    expect(ivs[0]).toHaveProperty('unit.text', 'km');
  });

  it('finds the "[VAR] is [NUMBER] [UNIT]" pattern', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: 'My income is 40 000 $',
    };
    const as = annotateTokens(s, new Set(), new Set());
    const ivs = findInlineVariables(as, {
      x: varDefPatterns.varNameIsNumberUnit,
    });
    expect(ivs[0]).toHaveProperty('varType', 'number');
    expect(ivs[0]).toHaveProperty('name.text', 'income');
    expect(ivs[0]).toHaveProperty('number.text', '40 000');
    expect(ivs[0]).toHaveProperty('unit.text', '$');
  });
});

describe('boostConfidence', () => {
  it('does nothing if it finds no patterns', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: 'no hay nada',
    };
    const as1 = annotateTokens(s, new Set(), new Set(['myvar']));
    const as2 = annotateTokens(s, new Set(), new Set(['myvar']));

    boostConfidence(as1, {
      varNameNumber: confidenceBoostPatterns.varNameNumber,
    });
    expect(as1).toEqual(as2);
  })
  it('boosts var confidence on "[VAR] [NUMBER]" pattern', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: 'myvar 4',
    };
    const as = annotateTokens(s, new Set(), new Set(['myvar']));
    boostConfidence(as, {
      varNameNumber: confidenceBoostPatterns.varNameNumber,
    });
    expect(as.tokens[0].annotation?.confidence).toBe(2);
  });

  it('boosts var confidence on "[VAR] is [NUMBER]" pattern', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: 'myvar is 4',
    };
    const as = annotateTokens(s, new Set(), new Set(['myvar']));
    boostConfidence(as, {
      varNameNumber: confidenceBoostPatterns.varNameIsNumber,
    });
    expect(as.tokens[0].annotation?.confidence).toBe(4);
  });

  it('boosts unit confidence on "[NUMBER] [UNIT]" pattern', () => {
    const s = {
      paragraphPath: [0],
      offset: 0,
      length: 0,
      text: '4 parsecs',
    };
    const as = annotateTokens(s, new Set(), new Set());
    boostConfidence(as, {
      varNameNumber: confidenceBoostPatterns.numberUnit,
    });
    expect(as.tokens[1].annotation?.confidence).toBe(2);
  });
});
