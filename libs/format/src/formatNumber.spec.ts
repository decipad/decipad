import { parseUnit } from '@decipad/language';
import { formatNumber } from './formatNumber';
import { F } from './testUtils';

const locale = 'en-US';

describe('formatNumber', () => {
  it('can format the number 10', () => {
    expect(formatNumber(locale, null, F(10))).toMatchInlineSnapshot(`"10"`);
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
// 10k usd
// 10G usd
// cm etc
// things that require scientific notation
//
// integration testing
//
// 100k / 1000 = 100 ?
// hours
// feet and inches
// cents
// accounting format (?)
// exponents
