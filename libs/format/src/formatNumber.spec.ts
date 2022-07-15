import { parseUnit } from '@decipad/language';
import { formatNumber, formatNumberForReact } from './formatNumber';
import { F, U, usd, usdPerDay } from './testUtils';

const locale = 'en-US';

// new defaults, 7 integer part, 2 precision part
describe('formatNumber as string', () => {
  it('can format the number 10', () => {
    const n = F(10);
    expect(formatNumber(locale, null, n)).toMatchInlineSnapshot(`"10"`);
    expect(formatNumberForReact(locale, null, n)).toMatchInlineSnapshot(
      `
      Array [
        Object {
          "args": 10,
          "type": "int",
        },
      ]
    `
    );
  });

  it('can format the number 10.005', () => {
    const n = F(1000, 999);
    expect(formatNumber(locale, null, n)).toMatchInlineSnapshot(
      // should be 1
      `"1.00100…"`
    );
    expect(formatNumberForReact(locale, null, n)).toMatchInlineSnapshot(
      `
      Array [
        Object {
          "args": 10,
          "type": "int",
        },
      ]
    `
    );
  });

  it('can format an infinite fraction', () => {
    expect(formatNumber(locale, null, F(1, 3))).toMatchInlineSnapshot(
      `"0.33333…"`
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

  it('formats numbers with infinite decimals', () => {
    expect(formatNumber('en-US', U([]), F(1).div(3), 2)).toMatchInlineSnapshot(
      `"0.33…"`
    );

    expect(formatNumber('en-US', U([]), F(1).div(3), 10)).toMatchInlineSnapshot(
      `"0.3333333333…"`
    );
  });

  it('formats numbers with units', () => {
    expect(
      formatNumber('en-US', U('meters/seconds'), F(10))
    ).toMatchInlineSnapshot(`"10 meters/seconds"`);
  });

  it('uses formatCurrency when the unit is a single currency', () => {
    expect(formatNumber('en-US', usd, F(100))).toMatchInlineSnapshot(`"100 $"`);
  });

  it('regression: does not use formatCurrency when there are more units than just the currency', () => {
    expect(formatNumber('en-US', usdPerDay, F(100))).toMatchInlineSnapshot(
      `"100 $ per day"`
    );
  });

  it('10k usd', () => {
    expect(formatNumber('en-US', usdPerDay, F(10000))).toMatchInlineSnapshot(
      `"100 $ per day"`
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

//
// reminder 0.(3) we need to tell this to the ui, not decide for the ui
// reminder 0.45.... we need to tell this to the ui?
//
// can be adjusted according to locale (add tests)
