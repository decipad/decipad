<<<<<<< HEAD
import { parseUnit } from '@decipad/language';
import { formatCurrency } from './formatCurrency';
import { formatNumber } from './formatNumber';
import { F } from './testUtils';

const locale = 'en-US';

describe('formatCurrency as string', () => {
  it('can format one dollar', () => {
    expect(
      formatCurrency(
        locale,
        { type: 'units', args: [parseUnit('usd')] },
        F(1),
        formatNumber
      )
    ).toMatchInlineSnapshot(`"$1"`);
  });

  it('can format one hundred thousand euros', () => {
    expect(
      formatCurrency(
        locale,
        { type: 'units', args: [parseUnit('eur')] },
        F(100000),
        formatNumber
      )
    ).toMatchInlineSnapshot(`"€ 100.000"`);
  });

  it('can format one hundred thousand usd', () => {
    expect(
      formatCurrency(
        locale,
        { type: 'units', args: [parseUnit('usd')] },
        F(100000),
        formatNumber
      )
    ).toMatchInlineSnapshot(`"$100,000"`);
  });

  it('can format one hundred thousand pounds', () => {
    expect(
      formatCurrency(
        locale,
        { type: 'units', args: [parseUnit('gbp')] },
        F(100000),
        formatNumber
      )
    ).toMatchInlineSnapshot(`"£100,000"`);
  });

  it('shows two decimal points by default when displaying currency', () => {
    expect(
      formatCurrency(
        locale,
        { type: 'units', args: [parseUnit('gbp')] },
        F(100000, 56),
        formatNumber
      )
    ).toMatchInlineSnapshot(`"£1785.71…"`);
  });
=======
import { F } from '@decipad/fraction';
import { formatCurrency } from './formatCurrency';
import { usd, usdShort } from './testUtils';

it('formats currencies', () => {
  expect(formatCurrency('en-US', usd, F(100))).toMatchInlineSnapshot(`"100 $"`);
  expect(formatCurrency('en-US', usdShort, F(100))).toMatchInlineSnapshot(
    `"100 $"`
  );
>>>>>>> main
});
