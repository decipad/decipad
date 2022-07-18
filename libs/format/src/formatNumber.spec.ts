import FFraction from '@decipad/fraction';
import { parseUnit } from '@decipad/language';
import * as CurrencyUnits from '../../language/src/units/currency-units';
import { formatNumber, numberAsString } from './formatNumber';
import {
  bananasPerDay,
  F,
  metersPerDay,
  perBanana,
  perDay,
  perEuros,
  u,
  U,
  usd,
  usdPerDay,
} from './testUtils';

const locale = 'en-US';

describe('formatNumber', () => {
  it('can format the number 10', () => {
    const partsOf = formatNumber(locale, null, F(10));
    expect(partsOf).toEqual([{ type: 'integer', value: '10' }]);
    expect(numberAsString(partsOf)).toEqual('10');
  });

  it('can format the negative number', () => {
    const partsOf = formatNumber(locale, null, F(-10));
    expect(partsOf).toEqual([
      { type: 'minusSign', value: '-' },
      { type: 'integer', value: '10' },
    ]);
    expect(numberAsString(partsOf)).toEqual('-10');
  });

  it('can format the number 1.001 to be 1', () => {
    const partsOf = formatNumber(locale, null, F(1000, 999));
    expect(partsOf).toEqual([
      {
        type: 'integer',
        value: '1',
      },
    ]);
    expect(numberAsString(partsOf)).toEqual('1');
  });

  it('can format the number 1.11111 to be 1.11', () => {
    const partsOf = formatNumber(locale, null, F(10, 9));
    expect(partsOf).toEqual([
      {
        type: 'integer',
        value: '1',
      },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '11' },
    ]);
    expect(numberAsString(partsOf)).toEqual('1.11');
  });

  it('can format an infinite fraction', () => {
    const partsOf = formatNumber(locale, null, F(1, 3));
    expect(partsOf).toEqual([
      {
        type: 'integer',
        value: '0',
      },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '33' },
    ]);
    expect(numberAsString(partsOf)).toEqual('0.33');
  });

  it('1/1000 km is one meter', () => {
    const partsOf = formatNumber(
      locale,
      U(u('m', { multiplier: new FFraction(1000) })),
      F(1, 1000)
    );
    expect(numberAsString(partsOf)).toEqual('1 m');
    expect(partsOf).toEqual([
      { type: 'integer', value: '1' },
      {
        partsOf: [{ base: 'length', type: 'unit', value: 'm' }],
        type: 'unit',
        value: 'm',
      },
    ]);
  });

  it('1/1000 kbananas is one banana', () => {
    const partsOf = formatNumber(
      locale,
      U(u('banana', { multiplier: new FFraction(1000) })),
      F(1, 1000)
    );
    expect(numberAsString(partsOf)).toEqual('1 bananas');
    expect(partsOf).toEqual([
      { type: 'integer', value: '1' },
      {
        partsOf: [
          { base: 'user-defined-unit', type: 'unit', value: 'bananas' },
        ],
        type: 'unit',
        value: 'bananas',
      },
    ]);
  });

  it('a thousand bananas', () => {
    const partsOf = formatNumber(locale, U(u('banana')), F(1000));
    expect(partsOf).toEqual([
      { type: 'integer', value: '1' },
      { type: 'literal', value: ' ' },
      { type: 'compact', value: 'thousand' },
      { type: 'literal', value: ' ' },
      { type: 'unit', value: 'bananas' },
    ]);
    expect(numberAsString(partsOf)).toEqual('1 thousand bananas');
  });

  it('language a thousand bananas', () => {
    const partsOf = formatNumber(
      locale,
      U(u('banana', { multiplier: new FFraction(1000) })),
      F(1)
    );
    expect(numberAsString(partsOf)).toEqual('1 kilobanana');
    expect(partsOf).toEqual([
      { type: 'integer', value: '1' },
      {
        partsOf: [
          { type: 'unit-prefix', value: 'kilo' },
          { base: 'user-defined-unit', type: 'unit', value: 'banana' },
        ],
        type: 'unit',
        value: 'kilobanana',
      },
    ]);
  });

  it('can format units and see it needs a prefix', () => {
    const partsOf = formatNumber(locale, U(u('m')), F(90000));
    expect(numberAsString(partsOf)).toEqual('90 km');
    expect(partsOf).toEqual([
      { type: 'integer', value: '90' },
      {
        partsOf: [
          { type: 'unit-prefix', value: 'k' },
          { base: 'length', type: 'unit', value: 'm' },
        ],
        type: 'unit',
        value: 'km',
      },
    ]);
  });

  it('prefix stuff with bananas', () => {
    const partsOf = formatNumber(locale, U(u('banana')), F(90000));
    expect(numberAsString(partsOf)).toEqual('90 thousand bananas');
    expect(partsOf).toEqual([
      { type: 'integer', value: '90' },
      { type: 'literal', value: ' ' },
      { type: 'compact', value: 'thousand' },
      { type: 'literal', value: ' ' },
      { type: 'unit', value: 'bananas' },
    ]);
  });

  it('picometers', () => {
    const partsOf = formatNumber(locale, U(u('m')), F(1, 90000));
    expect(partsOf).toEqual([
      { type: 'integer', value: '11' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '11' },
      {
        partsOf: [
          { type: 'unit-prefix', value: 'μ' },
          { base: 'length', type: 'unit', value: 'm' },
        ],
        type: 'unit',
        value: 'μm',
      },
    ]);
    expect(numberAsString(partsOf)).toEqual('11.11 μm');
  });

  it('picobananas', () => {
    const partsOf = formatNumber(locale, U(u('banana')), F(1, 90000));
    expect(numberAsString(partsOf)).toEqual('0 bananas');
    expect(partsOf).toEqual([
      { type: 'integer', value: '0' },
      { type: 'literal', value: ' ' },
      { type: 'unit', value: 'bananas' },
    ]);
  });

  it('part bananas', () => {
    const partsOf = formatNumber(locale, U(u('banana')), F(1, 100));
    expect(numberAsString(partsOf)).toEqual('0.01 bananas');
    expect(partsOf).toEqual([
      { type: 'integer', value: '0' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '01' },
      { type: 'literal', value: ' ' },
      { type: 'unit', value: 'bananas' },
    ]);
  });

  it('1/100 of 1km is 0.01km', () => {
    const partsOf = formatNumber(
      locale,
      // km
      U(u('m', { multiplier: new FFraction(1000) })),
      // 1/100 km = 0.01km
      F(1, 100)
    );
    expect(numberAsString(partsOf)).toEqual('10 m');
    expect(partsOf).toEqual([
      { type: 'integer', value: '10' },
      {
        partsOf: [{ base: 'length', type: 'unit', value: 'm' }],
        type: 'unit',
        value: 'm',
      },
    ]);
  });

  it('1/1000 of 1km is 1m', () => {
    const partsOf = formatNumber(
      locale,
      // km
      U(u('m', { multiplier: new FFraction(1000) })),
      // 1/1000 km = 1m
      F(1, 1000)
    );
    expect(partsOf).toEqual([
      { type: 'integer', value: '1' },
      {
        partsOf: [{ base: 'length', type: 'unit', value: 'm' }],
        type: 'unit',
        value: 'm',
      },
    ]);
    expect(numberAsString(partsOf)).toEqual('1 m');
  });

  it('format a exponent -> 69 m^420', () => {
    const partsOf = formatNumber(locale, U('m', { exp: F(420) }), F(69));
    expect(partsOf).toEqual([
      { type: 'integer', value: '69' },
      {
        partsOf: [
          { base: 'length', type: 'unit', value: 'm' },
          { value: '⁴²⁰', type: 'unit-exponent', originalValue: '420' },
        ],
        type: 'unit',
        value: 'm⁴²⁰',
      },
    ]);
    expect(numberAsString(partsOf)).toEqual('69 m⁴²⁰');
  });

  it('format a banana exponent -> 69 m^420', () => {
    const partsOf = formatNumber(locale, U('banana', { exp: F(420) }), F(69));
    expect(numberAsString(partsOf)).toEqual('69 bananas⁴²⁰');
    expect(partsOf).toEqual([
      { type: 'integer', value: '69' },
      {
        partsOf: [
          {
            base: 'user-defined-unit',
            type: 'unit',
            value: 'bananas',
          },
          { value: '⁴²⁰', type: 'unit-exponent', originalValue: '420' },
        ],
        type: 'unit',
        value: 'bananas⁴²⁰',
      },
    ]);
  });

  it('format a negative exponent -> 69 m^-420', () => {
    const partsOf = formatNumber(locale, U('m', { exp: F(-420) }), F(69));
    expect(partsOf).toEqual([
      { type: 'integer', value: '69' },
      {
        partsOf: [
          { base: 'length', type: 'unit', value: 'm' },
          { value: '⁻⁴²⁰', type: 'unit-exponent', originalValue: '-420' },
        ],
        type: 'unit',
        value: 'm⁻⁴²⁰',
      },
    ]);
    expect(numberAsString(partsOf)).toEqual('69 m⁻⁴²⁰');
  });

  it('can format a million', () => {
    const partsOf = formatNumber(locale, null, F(1000000));
    expect(partsOf).toEqual([
      { type: 'integer', value: '1' },
      { type: 'literal', value: ' ' },
      { type: 'compact', value: 'million' },
    ]);
    expect(numberAsString(partsOf)).toEqual('1 million');
  });

  it('can format a billion', () => {
    const partsOf = formatNumber(locale, null, F(1000000000));
    expect(partsOf).toEqual([
      { type: 'integer', value: '1' },
      { type: 'literal', value: ' ' },
      { type: 'compact', value: 'billion' },
    ]);
    expect(numberAsString(partsOf)).toEqual('1 billion');
  });

  it('can format a trillion and one', () => {
    const partsOf = formatNumber(locale, null, F(1000000000000));
    expect(partsOf).toEqual([
      { type: 'integer', value: '1' },
      { type: 'literal', value: ' ' },
      { type: 'compact', value: 'trillion' },
    ]);
    expect(numberAsString(partsOf)).toEqual('1 trillion');
  });

  it('can format an insanely large number', () => {
    const partsOf = formatNumber(
      locale,
      null,
      F(100000000000000000000000000000000000)
    );
    expect(numberAsString(partsOf)).toEqual('100E33');
    expect(partsOf).toEqual([
      { type: 'integer', value: '100' },
      { type: 'exponentSeparator', value: 'E' },
      { type: 'exponentInteger', value: '33' },
    ]);
  });

  it('can format an insanely large negative number', () => {
    const partsOf = formatNumber(
      locale,
      null,
      F(-100000000000000000000000000000000000)
    );
    expect(partsOf).toEqual([
      { type: 'minusSign', value: '-' },
      { type: 'integer', value: '100' },
      { type: 'exponentSeparator', value: 'E' },
      { type: 'exponentInteger', value: '33' },
    ]);
    expect(numberAsString(partsOf)).toEqual('-100E33');
  });

  it('can format an insanely large negative fraction', () => {
    const partsOf = formatNumber(
      locale,
      null,
      F(-1, 100000000000000000000000000000000000)
    );
    expect(numberAsString(partsOf)).toEqual('-10E-36');
    expect(partsOf).toEqual([
      { type: 'minusSign', value: '-' },
      { type: 'integer', value: '10' },
      { type: 'exponentSeparator', value: 'E' },
      { type: 'exponentMinusSign', value: '-' },
      { type: 'exponentInteger', value: '36' },
    ]);
  });

  it('can format an insanely large fraction', () => {
    const partsOf = formatNumber(
      locale,
      null,
      F(1, 100000000000000000000000000000000000)
    );
    expect(partsOf).toEqual([
      { type: 'integer', value: '10' },
      { type: 'exponentSeparator', value: 'E' },
      { type: 'exponentMinusSign', value: '-' },
      { type: 'exponentInteger', value: '36' },
    ]);
    expect(numberAsString(partsOf)).toEqual('10E-36');
  });

  // same four tests with units, and composed units
  // 0 usd is not a fraction of usd
  // 0 of a unit or invented unit can be
  // what about numbers between 0.001 and 0.0000000001 (or whatever is 12)

  it('can format one dollar', () => {
    const partsOf = formatNumber(
      locale,
      { type: 'units', args: [parseUnit('usd')] },
      F(1)
    );
    expect(partsOf).toEqual([
      { type: 'currency', value: '$' },
      { type: 'integer', value: '1' },
    ]);
    expect(numberAsString(partsOf)).toEqual('$1');
  });

  it('can format one hundred thousand euros', () => {
    const partsOf = formatNumber(
      locale,
      { type: 'units', args: [parseUnit('eur')] },
      F(100000)
    );
    expect(partsOf).toEqual([
      { type: 'currency', value: '€' },
      { type: 'integer', value: '100' },
      { type: 'compact', value: 'K' },
    ]);
    expect(numberAsString(partsOf)).toEqual('€100K');
  });

  it('can format one hundred thousand Yen', () => {
    const partsOf = formatNumber(
      locale,
      { type: 'units', args: [parseUnit('JPY')] },
      F(100000)
    );
    expect(partsOf).toEqual([
      { type: 'currency', value: '¥' },
      { type: 'integer', value: '100' },
      { type: 'compact', value: 'K' },
    ]);
    expect(numberAsString(partsOf)).toEqual('¥100K');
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
    const partsOf = formatNumber(
      locale,
      { type: 'units', args: [parseUnit('eur')] },
      F(100000000, 13)
    );
    expect(partsOf).toEqual([
      { type: 'currency', value: '€' },
      { type: 'integer', value: '7' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '69' },
      { type: 'compact', value: 'M' },
    ]);
    expect(numberAsString(partsOf)).toEqual('€7.69M');
  });

  it('can format one hundred thousand euros in france', () => {
    const partsOf = formatNumber(
      'fr-FR',
      { type: 'units', args: [parseUnit('eur')] },
      F(100000)
    );
    expect(numberAsString(partsOf).replace(/\s/g, ' ')).toEqual(
      '100 k €'.replace(/\s/g, ' ')
    );
  });

  it('can format one hundred thousand euros in germany', () => {
    const partsOf = formatNumber(
      'de-DE',
      { type: 'units', args: [parseUnit('eur')] },
      F(100000)
    );
    expect(numberAsString(partsOf).replace(/\s/g, ' ')).toEqual(
      '100.000 €'.replace(/\s/g, ' ')
    );
  });

  it('can format one hundred thousand usd', () => {
    const partsOf = formatNumber(
      locale,
      { type: 'units', args: [parseUnit('usd')] },
      F(1404000)
    );
    expect(partsOf).toEqual([
      { type: 'currency', value: '$' },
      { type: 'integer', value: '1' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '4' },
      { type: 'compact', value: 'M' },
    ]);
    expect(numberAsString(partsOf)).toEqual('$1.4M');
  });

  it('can format one hundred thousand pounds', () => {
    const partsOf = formatNumber(
      locale,
      { type: 'units', args: [parseUnit('gbp')] },
      F(100000)
    );
    expect(partsOf).toEqual([
      { type: 'currency', value: '£' },
      { type: 'integer', value: '100' },
      { type: 'compact', value: 'K' },
    ]);
    expect(numberAsString(partsOf)).toEqual('£100K');
  });

  it('can format one hundred thousand pounds in the island', () => {
    const partsOf = formatNumber(
      'en-UK',
      { type: 'units', args: [parseUnit('gbp')] },
      F(100000)
    );
    expect(partsOf).toEqual([
      { type: 'currency', value: '£' },
      { type: 'integer', value: '100' },
      { type: 'compact', value: 'K' },
    ]);
    expect(numberAsString(partsOf)).toEqual('£100K');
  });

  it('shows two decimal points by default when displaying currency', () => {
    const partsOf = formatNumber(
      locale,
      { type: 'units', args: [parseUnit('gbp')] },
      F(1000, 56)
    );
    expect(partsOf).toEqual([
      { type: 'currency', value: '£' },
      { type: 'integer', value: '17' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '86' },
    ]);
    expect(numberAsString(partsOf)).toEqual('£17.86');
  });

  it('shows 2 decimal points by default', () => {
    const partsOf = formatNumber(locale, null, F(1000, 56));
    expect(partsOf).toEqual([
      { type: 'integer', value: '17' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '86' },
    ]);
    expect(numberAsString(partsOf)).toEqual('17.86');
  });

  it('is not ambiguous displaying results', () => {
    const partsOf = formatNumber(locale, null, F(1, 100));
    expect(partsOf).toEqual([
      { type: 'integer', value: '0' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '01' },
    ]);
    expect(numberAsString(partsOf)).toEqual('0.01');
  });

  it('formats numbers with infinite decimals', () => {
    const partsOf2 = formatNumber('en-US', null, F(1).div(3), {
      maximumFractionDigits: 2,
    });
    const partsOf10 = formatNumber('en-US', null, F(1).div(3), {
      maximumFractionDigits: 10,
    });
    expect(partsOf2).toEqual([
      { type: 'integer', value: '0' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '33' },
    ]);
    expect(numberAsString(partsOf2)).toEqual('0.33');
    expect(partsOf10).toEqual([
      { type: 'integer', value: '0' },
      { type: 'decimal', value: '.' },
      { type: 'fraction', value: '3333333333' },
    ]);
    expect(numberAsString(partsOf10)).toEqual('0.3333333333');
  });

  it('formats numbers with units', () => {
    const partsOf = formatNumber('en-US', metersPerDay, F(10));
    expect(partsOf).toEqual([
      { type: 'integer', value: '10' },
      {
        partsOf: [
          { base: 'length', type: 'unit', value: 'meters' },
          { type: 'unit-literal', value: ' ' },
          { type: 'unit-group', value: 'per' },
          { type: 'unit-literal', value: ' ' },
          { base: 'second', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: 'meters per day',
      },
    ]);
    expect(numberAsString(partsOf)).toEqual('10 meters per day');
  });

  it('formats bananas with units', () => {
    const partsOf = formatNumber('en-US', bananasPerDay, F(10));
    expect(partsOf).toEqual([
      { type: 'integer', value: '10' },
      {
        partsOf: [
          { base: 'user-defined-unit', type: 'unit', value: 'bananas' },
          { type: 'unit-literal', value: ' ' },
          { type: 'unit-group', value: 'per' },
          { type: 'unit-literal', value: ' ' },
          { base: 'second', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: 'bananas per day',
      },
    ]);
    expect(numberAsString(partsOf)).toEqual('10 bananas per day');
  });

  it('uses formatCurrency when the unit is a single currency', () => {
    const partsOf = formatNumber('en-US', usd, F(100));
    expect(partsOf).toEqual([
      { type: 'currency', value: '$' },
      { type: 'integer', value: '100' },
    ]);
    expect(numberAsString(partsOf)).toEqual('$100');
  });

  it('does not format as currency when there are more units than just the currency', () => {
    const partsOf = formatNumber('en-US', usdPerDay, F(100));
    expect(numberAsString(partsOf)).toEqual('100 $ per day');
    expect(partsOf).toEqual([
      { type: 'integer', value: '100' },
      {
        partsOf: [
          { base: 'currency', originalValue: '$', type: 'unit', value: '$' },
          { type: 'unit-literal', value: ' ' },
          { type: 'unit-group', value: 'per' },
          { type: 'unit-literal', value: ' ' },
          { base: 'second', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: '$ per day',
      },
    ]);
  });

  it('shows per day in human readable fashion', () => {
    const partsOf = formatNumber('en-US', perDay, F(100));
    expect(numberAsString(partsOf)).toEqual('100 per day');
    expect(partsOf).toEqual([
      { type: 'integer', value: '100' },
      {
        partsOf: [
          { type: 'unit-literal', value: ' ' },
          { type: 'unit-group', value: 'per' },
          { type: 'unit-literal', value: ' ' },
          { base: 'second', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: 'per day',
      },
    ]);
  });

  it('shows per day in human readable for bananas', () => {
    const partsOf = formatNumber('en-US', perBanana, F(100));
    expect(numberAsString(partsOf)).toEqual('100 per banana');
    expect(partsOf).toEqual([
      { type: 'integer', value: '100' },
      {
        partsOf: [
          { type: 'unit-literal', value: ' ' },
          { type: 'unit-group', value: 'per' },
          { type: 'unit-literal', value: ' ' },
          { base: 'user-defined-unit', type: 'unit', value: 'banana' },
        ],
        type: 'unit',
        value: 'per banana',
      },
    ]);
  });

  it('shows per day in human readable for euros', () => {
    const partsOf = formatNumber('en-US', perEuros, F(100));
    expect(numberAsString(partsOf)).toEqual('100 per €');
    expect(partsOf).toEqual([
      { type: 'integer', value: '100' },
      {
        partsOf: [
          { type: 'unit-literal', value: ' ' },
          { type: 'unit-group', value: 'per' },
          { type: 'unit-literal', value: ' ' },
          {
            base: 'currency',
            originalValue: 'euro',
            type: 'unit',
            value: '€',
          },
        ],
        type: 'unit',
        value: 'per €',
      },
    ]);
  });

  it('10k usd', () => {
    const partsOf = formatNumber('en-US', usdPerDay, F(10000));
    expect(partsOf).toEqual([
      { type: 'integer', value: '10' },
      { type: 'compact', value: 'K' },
      {
        partsOf: [
          { base: 'currency', originalValue: '$', type: 'unit', value: '$' },
          { type: 'unit-literal', value: ' ' },
          { type: 'unit-group', value: 'per' },
          { type: 'unit-literal', value: ' ' },
          { base: 'second', type: 'unit', value: 'day' },
        ],
        type: 'unit',
        value: '$ per day',
      },
    ]);
    expect(numberAsString(partsOf)).toEqual('10K $ per day');
  });
});
