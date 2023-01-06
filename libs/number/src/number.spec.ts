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

    expect(fromNumber(undefined)).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);
  });

  test('abs', () => {
    expect(fromNumber(-10).abs()).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": false,
        "n": 10n,
        "s": 1n,
      }
    `);
    expect(fromNumber(undefined).abs()).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);
    expect(fromNumber(-Infinity).abs()).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": -1n,
      }
    `);
  });

  test('neg', () => {
    expect(fromNumber(10).neg()).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": false,
        "n": 10n,
        "s": -1n,
      }
    `);

    expect(fromNumber(-10).neg()).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": false,
        "n": 10n,
        "s": 1n,
      }
    `);

    expect(fromNumber(undefined).neg()).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(-Infinity).neg()).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": 1n,
      }
    `);

    expect(fromNumber(Infinity).neg()).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": -1n,
      }
    `);
  });

  test('add', () => {
    expect(fromNumber(10).add(fromNumber(5))).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": false,
        "n": 15n,
        "s": 1n,
      }
    `);

    expect(fromNumber(undefined).add(fromNumber(5))).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(undefined).add(fromNumber(Infinity)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(-Infinity).add(fromNumber(Infinity)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": -1n,
      }
    `);

    expect(fromNumber(undefined).add(fromNumber(undefined)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(Infinity).add(fromNumber(undefined)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": 1n,
      }
    `);
  });

  test('sub', () => {
    expect(fromNumber(10).sub(fromNumber(5))).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": false,
        "n": 5n,
        "s": 1n,
      }
    `);

    expect(fromNumber(undefined).sub(fromNumber(5))).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(undefined).sub(fromNumber(Infinity)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(-Infinity).sub(fromNumber(Infinity)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": -1n,
      }
    `);

    expect(fromNumber(undefined).sub(fromNumber(undefined)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(Infinity).sub(fromNumber(undefined)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": 1n,
      }
    `);
  });

  test('mul', () => {
    expect(fromNumber(10).mul(fromNumber(5))).toMatchInlineSnapshot(`
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 50n,
          "s": 1n,
        }
      `);

    expect(fromNumber(-10).mul(fromNumber(-5))).toMatchInlineSnapshot(`
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 50n,
          "s": 1n,
        }
      `);

    expect(fromNumber(10).mul(fromNumber(-5))).toMatchInlineSnapshot(`
      DeciNumber {
        "d": 1n,
        "infinite": false,
        "n": 50n,
        "s": -1n,
      }
    `);

    expect(fromNumber(undefined).mul(fromNumber(5))).toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(undefined).mul(fromNumber(Infinity)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(-Infinity).mul(fromNumber(Infinity)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": -1n,
      }
    `);

    expect(fromNumber(undefined).mul(fromNumber(undefined)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": undefined,
        "n": undefined,
        "s": undefined,
      }
    `);

    expect(fromNumber(Infinity).mul(fromNumber(undefined)))
      .toMatchInlineSnapshot(`
      DeciNumber {
        "d": undefined,
        "infinite": true,
        "n": undefined,
        "s": 1n,
      }
    `);
  });

  // div: DeciNumber;
  // pow: DeciNumber;
  // gcd: DeciNumber;
  // lcm: DeciNumber;

  // mod(n?: number | string | DeciNumber): DeciNumber;

  // ceil(places?: number): DeciNumber;
  // floor(places?: number): DeciNumber;
  // round(places?: number): DeciNumber;

  // inverse(): DeciNumber;

  // simplify(eps?: number): DeciNumber;

  // equals(n: number | string | DeciNumber): boolean;
  // compare(n: number | string | DeciNumber): number;
  // divisible(n: number | string | DeciNumber): boolean;

  // valueOf(): number;
  // toString(decimalPlaces?: number): string;
  // toLatex(excludeWhole?: boolean): string;
  // toDeciNumber(excludeWhole?: boolean): string;
  // toContinued(): number[];
  // clone(): DeciNumber;
});
