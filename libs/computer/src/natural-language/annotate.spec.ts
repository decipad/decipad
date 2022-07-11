import { tagNumber, tagUnit } from './annotate';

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

  it('adds annotation if input is built-in unit', () => {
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
