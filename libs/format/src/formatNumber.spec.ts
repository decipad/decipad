import { parseUnit } from '@decipad/language';
import { formatNumber } from './formatNumber';
import { F, U } from './testUtils';

const locale = 'en-US';

describe('formatNumber as string', () => {
  it('can format the number 10', () => {
    expect(formatNumber(locale, null, F(10))).toMatchInlineSnapshot(`"10"`);
  });

  it('can format an infinite fraction', () => {
    expect(formatNumber(locale, null, F(1, 3))).toMatchInlineSnapshot(
      `"0.(3)"`
    );
  });

  it('can format units with multipliers', () => {
    expect(formatNumber(locale, U('km'), F(1, 1000))).toMatchInlineSnapshot(
      `"0.001 kms"`
    );
  });

  it('format a exponent -> 69 m^420', () => {
    expect(
      formatNumber(locale, U('m', { exp: F(420) }), F(69))
    ).toMatchInlineSnapshot(`"69 m⁴²⁰"`);
  });

  it('format a exponent that is one dimensional unit -> 0.0001 km', () => {
    expect(
      formatNumber(locale, U('m', { exp: F(420) }), F(69))
    ).toMatchInlineSnapshot(`"69 m⁴²⁰"`);
  });

  it('can format a million', () => {
    expect(formatNumber(locale, null, F(1000000))).toMatchInlineSnapshot(
      `"1,000,000"`
    );
  });

  it('can format a billion', () => {
    expect(formatNumber(locale, null, F(1000000000))).toMatchInlineSnapshot(
      `"1,000,000,000"`
    );
  });

  it('can format one dollar', () => {
    expect(
      formatNumber(locale, { type: 'units', args: [parseUnit('usd')] }, F(1))
    ).toMatchInlineSnapshot(`"$1"`);
  });

  it('can format one hundred thousand euros', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('eur')] },
        F(100000)
      )
    ).toMatchInlineSnapshot(`"€ 100.000"`);
  });

  it('can format one hundred thousand usd', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('usd')] },
        F(100000)
      )
    ).toMatchInlineSnapshot(`"$100,000"`);
  });

  it('can format one hundred thousand pounds', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('gbp')] },
        F(100000)
      )
    ).toMatchInlineSnapshot(`"£100,000"`);
  });

  it('shows two decimal points by default when displaying currency', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('gbp')] },
        F(100000, 56)
      )
    ).toMatchInlineSnapshot(`"£1785.71…"`);
  });

  it('shows five decimal points by default', () => {
    expect(formatNumber(locale, null, F(100000, 56))).toMatchInlineSnapshot(
      `"1785.71429…"`
    );
  });

  it('is not ambiguous displaying results', () => {
    expect(formatNumber(locale, null, F(1, 100))).toMatchInlineSnapshot(
      `"0.01"`
    );
  });
});

// with max digits

// -> 9 digits
// integerPart (7)
// decimalPart (2)
// convert to exponents -> multiplier (money, weights)
//
// $10/sec is $10 per sec.
// 10k usd
// 10G usd
// cm etc
// things that require scientific notation
//
// integration testing
//
// 100k / 1000 = 100 ?
// hours 3:30
// feet and inches 5''9'
// cents $10 50 cents
// exponents

// formatNumber 2
// formatNumber 2 test
// -> decoupling entre composicao numero, e criar a string
// [{type: integerPart, n: 123, {type: dot}, }]
// 9 digitos default, 2 decimais ( 7 integerPart, 2 decimals)
// decoupled.join('')
