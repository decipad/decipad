import { fromNumber } from '.';

describe('Deci number', () => {
  it('can be constructed from a fraction-like number', () => {
    expect(fromNumber({ n: 1, d: 2, s: -1 })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 2n,
        "infinite": false,
        "n": 1n,
        "s": -1n,
      }
    `);
    expect(fromNumber({ n: 1n, d: '2', s: -1n })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 2n,
        "infinite": false,
        "n": 1n,
        "s": -1n,
      }
    `);

    expect(fromNumber({ n: '1', d: '2', s: '-1' })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 2n,
        "infinite": false,
        "n": 1n,
        "s": -1n,
      }
    `);

    expect(fromNumber(3)).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": false,
        "n": 3n,
        "s": 1n,
      }
    `);

    expect(fromNumber(3, 2)).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 2n,
        "infinite": false,
        "n": 3n,
        "s": 1n,
      }
    `);

    expect(fromNumber(Infinity)).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": 1n,
      }
    `);

    expect(fromNumber(Infinity, Infinity)).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(Infinity, 0)).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": 1n,
      }
    `);

    expect(fromNumber(-Infinity)).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": -1n,
      }
    `);

    expect(fromNumber({ n: Infinity })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber({ n: 1, d: Infinity })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": undefined,
        "n": 0n,
        "s": 1,
      }
    `);

    expect(fromNumber({ n: 1, d: -Infinity })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": undefined,
        "n": 0n,
        "s": -1,
      }
    `);

    expect(fromNumber({ n: -1, d: -Infinity })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": undefined,
        "n": 0n,
        "s": 1,
      }
    `);

    expect(fromNumber({ n: Infinity, d: Infinity })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(0, 0)).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber({ n: 0, d: 0 })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber({ n: 0, d: 0, s: 1 })).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);
  });
});
