import { parseUnit } from '@decipad/language';
import * as CurrencyUnits from '../../language/src/units/currency-units';
import { formatNumber } from './formatNumber';
import { F, metersPerDay, perDay, U, usd, usdPerDay } from './testUtils';

const locale = 'en-US';

describe('formatNumber', () => {
  it('can format the number 10', () => {
    const n = F(10);
    expect(formatNumber(locale, null, n)).toEqual([
      { type: 'integer', value: '10' },
    ]);
  });

  it('can format the number 1.001 to be 1', () => {
    const n = F(1000, 999);
    expect(formatNumber(locale, null, n)).toEqual([
      {
        type: 'integer',
        value: '1',
      },
    ]);
  });

  it('can format the number 1.11111 to be 1.11', () => {
    const n = F(10, 9);
    expect(formatNumber(locale, null, n)).toEqual([
      {
        type: 'integer',
        value: '1',
      },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '11' },
    ]);
  });

  it('can format an infinite fraction', () => {
    expect(formatNumber(locale, null, F(1, 3))).toEqual([
      {
        type: 'integer',
        value: '0',
      },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '33' },
    ]);
  });

  it('can format units with multipliers', () => {
    expect(formatNumber(locale, U('km'), F(1, 1000))).toEqual([
      { type: 'integer', value: '0' },
      {
        partsOf: [{ asString: 'kms', type: 'unit', value: 'kms' }],
        type: 'unit',
        value: 'kms',
      },
    ]);
  });

  it('format a exponent -> 69 m^420', () => {
    expect(formatNumber(locale, U('m', { exp: F(420) }), F(69))).toEqual([
      { type: 'integer', value: '69' },
      {
        partsOf: [
          { asString: 'm', type: 'unit', value: 'm' },
          { asString: '⁴²⁰', type: 'unit-exponent', value: '420' },
        ],
        type: 'unit',
        value: 'm ⁴²⁰',
      },
    ]);
  });

  it('can format a million', () => {
    expect(formatNumber(locale, null, F(1000000))).toEqual([
      { type: 'integer', value: '1' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
    ]);
  });

  it('can format a billion', () => {
    expect(formatNumber(locale, null, F(1000000000))).toEqual([
      { type: 'integer', value: '1' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
    ]);
  });

  it('can format a trillion and one', () => {
    expect(formatNumber(locale, null, F(1000000000001))).toEqual([
      { type: 'integer', value: '1' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '001' },
    ]);
  });

  it('can format one dollar', () => {
    expect(
      formatNumber(locale, { type: 'units', args: [parseUnit('usd')] }, F(1))
    ).toEqual([
      { type: 'currency', value: '$' },
      { type: 'integer', value: '1' },
    ]);
  });

  it('can format one hundred thousand euros', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('eur')] },
        F(100000)
      )
    ).toEqual([
      { type: 'currency', value: '€' },
      { type: 'integer', value: '100' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
    ]);
  });

  it('can format one hundred thousand Yen', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('JPY')] },
        F(100000)
      )
    ).toEqual([
      { type: 'currency', value: '¥' },
      { type: 'integer', value: '100' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
    ]);
  });

  test.each(CurrencyUnits.units.map((x) => x.baseQuantity))(
    'given currency %p the unit is parsed as monies',
    (fx) => {
      expect(
        formatNumber(
          locale,
          { type: 'units', args: [parseUnit(fx)] },
          F(100000)
        ).map((x) => x.type)
      ).toContain('currency');
    }
  );

  const prettyCurrencies = CurrencyUnits.units.filter((x) => x.pretty);
  test.each(prettyCurrencies.map((x) => x.baseQuantity))(
    'currency %p is pretty printed',
    (fx) => {
      expect(prettyCurrencies.map((x) => x.pretty)).toContain(
        formatNumber(
          locale,
          { type: 'units', args: [parseUnit(fx)] },
          F(100000)
        )
          .filter((x) => x.type === 'currency')
          .map((x) => x.value)[0]
      );
    }
  );

  it('can format one hundred thousand euros with decimal points', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('eur')] },
        F(100000000, 13)
      )
    ).toEqual([
      { type: 'currency', value: '€' },
      { type: 'integer', value: '7' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '692' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '307' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '69' },
    ]);
  });

  it('can format one hundred thousand euros in germany', () => {
    expect(
      encodeURIComponent(
        formatNumber(
          'de-DE',
          { type: 'units', args: [parseUnit('eur')] },
          F(100000)
        ).join('')
      )
    ).toEqual(
      encodeURIComponent(
        [
          { type: 'integer', value: '100' },
          { type: 'group', value: '.' },
          { type: 'integer', value: '000' },
          { type: 'literal', value: ' ' },
          { type: 'currency', value: '€' },
        ].join('')
      )
    );
  });

  it('can format one hundred thousand usd', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('usd')] },
        F(100000)
      )
    ).toEqual([
      { type: 'currency', value: '$' },
      { type: 'integer', value: '100' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
    ]);
  });

  it('can format one hundred thousand pounds', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('gbp')] },
        F(100000)
      )
    ).toEqual([
      { type: 'currency', value: '£' },
      { type: 'integer', value: '100' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
    ]);
  });

  it('shows two decimal points by default when displaying currency', () => {
    expect(
      formatNumber(
        locale,
        { type: 'units', args: [parseUnit('gbp')] },
        F(100000, 56)
      )
    ).toEqual([
      { type: 'currency', value: '£' },
      { type: 'integer', value: '1' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '785' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '71' },
    ]);
  });

  it('shows 2 decimal points by default', () => {
    expect(formatNumber(locale, null, F(100000, 56))).toEqual([
      { type: 'integer', value: '1' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '785' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '71' },
    ]);
  });

  it('is not ambiguous displaying results', () => {
    expect(formatNumber(locale, null, F(1, 100))).toEqual([
      { type: 'integer', value: '0' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '01' },
    ]);
  });

  it('formats numbers with infinite decimals', () => {
    expect(formatNumber('en-US', null, F(1).div(3), 2)).toEqual([
      { type: 'integer', value: '0' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '33' },
    ]);
    expect(formatNumber('en-US', null, F(1).div(3), 10)).toEqual([
      { type: 'integer', value: '0' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '3333333333' },
    ]);
  });

  it('formats numbers with units', () => {
    expect(formatNumber('en-US', metersPerDay, F(10))).toEqual([
      { type: 'integer', value: '10' },
      {
        partsOf: [
          { asString: 'meters', type: 'unit', value: 'meters' },
          { asString: 'per', type: 'unit-group', value: 'per' },
          { asString: 'day', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: 'meters per day',
      },
    ]);
  });

  it('uses formatCurrency when the unit is a single currency', () => {
    expect(formatNumber('en-US', usd, F(100))).toEqual([
      { type: 'currency', value: '$' },
      { type: 'integer', value: '100' },
    ]);
  });

  it('does not format as currency when there are more units than just the currency', () => {
    expect(formatNumber('en-US', usdPerDay, F(100))).toEqual([
      { type: 'integer', value: '100' },
      {
        partsOf: [
          { asString: '$', base: 'currency', type: 'unit', value: '$' },
          { asString: 'per', type: 'unit-group', value: 'per' },
          { asString: 'day', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: '$ per day',
      },
    ]);
  });

  it('shows per day in human readable fashion', () => {
    expect(formatNumber('en-US', perDay, F(100))).toEqual([
      { type: 'integer', value: '100' },
      {
        partsOf: [
          { asString: 'per', type: 'unit-group', value: 'per' },
          { asString: 'day', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: 'per day',
      },
    ]);
  });

  it('10k usd', () => {
    expect(formatNumber('en-US', usdPerDay, F(10000))).toEqual([
      { type: 'integer', value: '10' },
      { type: 'group', value: ',' },
      { type: 'integer', value: '000' },
      {
        partsOf: [
          { asString: '$', base: 'currency', type: 'unit', value: '$' },
          { asString: 'per', type: 'unit-group', value: 'per' },
          { asString: 'day', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: '$ per day',
      },
    ]);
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
// non standard units
// display percentages
