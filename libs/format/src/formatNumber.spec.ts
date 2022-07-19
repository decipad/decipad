import FFraction from '@decipad/fraction';
import { parseUnit } from '@decipad/language';
import * as CurrencyUnits from '../../language/src/units/currency-units';
import { formatNumber, numberAsString } from './formatNumber';
import {
  bananasPerDay,
  F,
  metersPerDay,
  metersPerSecond,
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
  describe('default rules', () => {
    describe('unitless', () => {
      it('10 = 10', () => {
        const partsOf = formatNumber(locale, null, F(10));
        expect(partsOf).toEqual([{ type: 'integer', value: '10' }]);
        expect(numberAsString(partsOf)).toEqual('10');
      });

      it('-10 = -10', () => {
        const partsOf = formatNumber(locale, null, F(-10));
        expect(partsOf).toEqual([
          { type: 'minusSign', value: '-' },
          { type: 'integer', value: '10' },
        ]);
        expect(numberAsString(partsOf)).toEqual('-10');
      });

      it('1.001 = 1', () => {
        const partsOf = formatNumber(locale, null, F(1000, 999));
        expect(partsOf).toEqual([
          {
            type: 'integer',
            value: '1',
          },
        ]);
        expect(numberAsString(partsOf)).toEqual('1');
      });

      it('1.11111 = 1.11', () => {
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

      it('0.(3) = 0.33', () => {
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

      it('1/27.932.716.234.532.345.672.234.567 = 35.80031×10⁻²⁷', () => {
        const partsOf = formatNumber(
          locale,
          null,
          F(1n, 27932716234532345672234567n)
        );
        expect(partsOf).toEqual([
          { type: 'integer', value: '35' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '80031' },
          { originalValue: 'E', type: 'exponentSeparator', value: '×10' },
          { originalValue: '-', type: 'exponentMinusSign', value: '⁻' },
          { originalValue: '27', type: 'exponentInteger', value: '²⁷' },
        ]);
        expect(numberAsString(partsOf)).toEqual('35.80031×10⁻²⁷');
      });

      it('1,000 in 56 parts = 17.86 each', () => {
        const partsOf = formatNumber(locale, null, F(1000, 56));
        expect(partsOf).toEqual([
          { type: 'integer', value: '17' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '86' },
        ]);
        expect(numberAsString(partsOf)).toEqual('17.86');
      });

      it('1/100 = 0.01`', () => {
        const partsOf = formatNumber(locale, null, F(1, 100));
        expect(partsOf).toEqual([
          { type: 'integer', value: '0' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '01' },
        ]);
        expect(numberAsString(partsOf)).toEqual('0.01');
      });

      it('1,000,000 = 1 million', () => {
        const partsOf = formatNumber(locale, null, F(1000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'million' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 million');
      });

      it('1,000,000,000 = 1 billion', () => {
        const partsOf = formatNumber(locale, null, F(1000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'billion' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 billion');
      });

      it('1,000,000,000 = 1 trillion', () => {
        const partsOf = formatNumber(locale, null, F(1000000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'trillion' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 trillion');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 = 100×10⁻³³', () => {
        const partsOf = formatNumber(
          locale,
          null,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100×10³³');
        expect(partsOf).toEqual([
          { type: 'integer', value: '100' },
          { type: 'exponentSeparator', originalValue: 'E', value: '×10' },
          { type: 'exponentInteger', originalValue: '33', value: '³³' },
        ]);
      });

      it('-100,000,000,000,000,000,000,000,000,000,000,000 = -100×10³³', () => {
        const partsOf = formatNumber(
          locale,
          null,
          F(-100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('-100×10³³');
        expect(partsOf).toEqual([
          { type: 'minusSign', value: '-' },
          { type: 'integer', value: '100' },
          { type: 'exponentSeparator', originalValue: 'E', value: '×10' },
          { originalValue: '33', type: 'exponentInteger', value: '³³' },
        ]);
      });

      it('-1/100,000,000,000,000,000,000,000,000,000,000,000 = -10×10⁻³⁶', () => {
        const partsOf = formatNumber(
          locale,
          null,
          F(-1, 100000000000000000000000000000000000)
        );
        expect(partsOf).toEqual([
          { type: 'minusSign', value: '-' },
          { type: 'integer', value: '10' },
          { type: 'exponentSeparator', originalValue: 'E', value: '×10' },
          { type: 'exponentMinusSign', originalValue: '-', value: '⁻' },
          { originalValue: '36', type: 'exponentInteger', value: '³⁶' },
        ]);
        expect(numberAsString(partsOf)).toEqual('-10×10⁻³⁶');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 = 10×10⁻³⁶', () => {
        const partsOf = formatNumber(
          locale,
          null,
          F(1, 100000000000000000000000000000000000)
        );
        expect(partsOf).toEqual([
          { type: 'integer', value: '10' },
          { originalValue: 'E', type: 'exponentSeparator', value: '×10' },
          { originalValue: '-', type: 'exponentMinusSign', value: '⁻' },
          { originalValue: '36', type: 'exponentInteger', value: '³⁶' },
        ]);
        expect(numberAsString(partsOf)).toEqual('10×10⁻³⁶');
      });
    });

    describe('known units', () => {
      it('1/1000 km = 1m', () => {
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

      it('23/2 km = 11.5 km', () => {
        const partsOf = formatNumber(
          locale,
          U(u('m', { multiplier: new FFraction(1000) })),
          F(23, 2)
        );
        expect(numberAsString(partsOf)).toEqual('11.5 km');
        expect(partsOf).toEqual([
          { type: 'integer', value: '11' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '5' },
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

      it('90,000 m = 90 km', () => {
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
      it('90,000 m/day = 90 km/day', () => {
        const partsOf = formatNumber(locale, metersPerDay, F(90000));
        expect(numberAsString(partsOf)).toEqual('90K meters per day');
      });

      it('90,000 m/second = 90 km/second', () => {
        const partsOf = formatNumber(locale, metersPerSecond, F(90000));
        expect(numberAsString(partsOf)).toEqual('90K m per second');
      });

      it('1/90000 meters = 11.11 μm', () => {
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
      it('1/100 meters = 10 mm', () => {
        const partsOf = formatNumber(locale, U(u('m')), F(1, 100));
        expect(partsOf).toEqual([
          { type: 'integer', value: '10' },
          {
            partsOf: [
              { type: 'unit-prefix', value: 'm' },
              { base: 'length', type: 'unit', value: 'm' },
            ],
            type: 'unit',
            value: 'mm',
          },
        ]);
        expect(numberAsString(partsOf)).toEqual('10 mm');
      });
      it('1/100 km = 10 m', () => {
        const partsOf = formatNumber(
          locale,
          U(u('m', { multiplier: new FFraction(1000) })),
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

      it('69 m^420 = 69 m⁴²⁰', () => {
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
      it('69 m^-420 = 69 m⁻⁴²⁰', () => {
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
      it('1,000,000,000 meters = 1 terameters', () => {
        const partsOf = formatNumber(locale, U(u('meters')), F(1000000000000));
        expect(numberAsString(partsOf)).toEqual('1 terameters');
      });
      it('1,000,000 meters = 1 gigameters', () => {
        const partsOf = formatNumber(locale, U(u('meters')), F(1000000000));
        expect(numberAsString(partsOf)).toEqual('1 gigameters');
      });

      it('1,000,000,000 meters/day = 1T meters per day', () => {
        const partsOf = formatNumber(locale, metersPerDay, F(1000000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'compact', value: 'T' },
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
        expect(numberAsString(partsOf)).toEqual('1T meters per day');
      });

      it('10 meter/day = 10 meters per day', () => {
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
      it('100/day = 100 per day', () => {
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
    });

    describe('known currencies conform to standard', () => {
      test.each(CurrencyUnits.units.map((x) => x.baseQuantity))(
        '%p is monies?',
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
        '%p is pretty printed?',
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
    });

    describe('currencies', () => {
      it('1 usd = $1', () => {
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

      it('-100 usd = -$100', () => {
        const partsOf = formatNumber(
          locale,
          { type: 'units', args: [parseUnit('usd')] },
          F(-100)
        );
        expect(partsOf).toEqual([
          { type: 'minusSign', value: '-' },
          { type: 'currency', value: '$' },
          { type: 'integer', value: '100' },
        ]);
        expect(numberAsString(partsOf)).toEqual('-$100');
      });

      it('11.5 gbp = £11.5', () => {
        const partsOf = formatNumber(
          locale,
          { type: 'units', args: [parseUnit('gbp')] },
          F(23, 2)
        );
        expect(numberAsString(partsOf)).toEqual('£11.5');
      });

      it('$11.5/day = 11.5 $ per day', () => {
        const partsOf = formatNumber(locale, usdPerDay, F(23, 2));
        expect(numberAsString(partsOf)).toEqual('11.5 $ per day');
      });

      it('100 usd = $100', () => {
        const partsOf = formatNumber('en-US', usd, F(100));
        expect(partsOf).toEqual([
          { type: 'currency', value: '$' },
          { type: 'integer', value: '100' },
        ]);
        expect(numberAsString(partsOf)).toEqual('$100');
      });

      it('100,000 gbp = £100K', () => {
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

      it('100,000 eur = €100K', () => {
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

      it('100,000 yen = ¥100K', () => {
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

      it('100,000,000 / 13 Euros = €7.69M', () => {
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

      it('1,404,000 $ = $1.4M', () => {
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

      it('1,000 gbp in 56 parts = £17.86 each', () => {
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

      it('1/1000 k$ = $1', () => {
        const partsOf = formatNumber(
          locale,
          U(u('$', { multiplier: new FFraction(1000) })),
          F(1, 1000)
        );
        expect(numberAsString(partsOf)).toEqual('1 $');
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          {
            partsOf: [
              {
                base: 'currency',
                originalValue: '$',
                type: 'unit',
                value: '$',
              },
            ],
            type: 'unit',
            value: '$',
          },
        ]);
      });

      it('1 k$ = 1k$', () => {
        const partsOf = formatNumber(
          locale,
          U(u('$', { multiplier: new FFraction(1000) })),
          F(1)
        );
        expect(numberAsString(partsOf)).toEqual('1 k$');
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          {
            partsOf: [
              { type: 'unit-prefix', value: 'k' },
              {
                base: 'currency',
                originalValue: '$',
                type: 'unit',
                value: '$',
              },
            ],
            type: 'unit',
            value: 'k$',
          },
        ]);
      });
      it('1 k$ = 1 k$', () => {
        const partsOf = formatNumber(
          locale,
          U(u('usd', { multiplier: new FFraction(1000) })),
          F(1)
        );
        expect(numberAsString(partsOf)).toEqual('1 k$');
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          {
            partsOf: [
              { type: 'unit-prefix', value: 'k' },
              {
                base: 'currency',
                originalValue: 'usd',
                type: 'unit',
                value: '$',
              },
            ],
            type: 'unit',
            value: 'k$',
          },
        ]);
      });
      it('$1000 = 1 $k', () => {
        const partsOf = formatNumber(locale, U(u('$')), F(1000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          {
            partsOf: [
              { type: 'unit-prefix', value: 'k' },
              {
                base: 'currency',
                originalValue: '$',
                type: 'unit',
                value: '$',
              },
            ],
            type: 'unit',
            value: 'k$',
          },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 k$');
      });
      it('69 $^420 = 69 $⁴²⁰', () => {
        const partsOf = formatNumber(locale, U('usd', { exp: F(420) }), F(69));
        expect(numberAsString(partsOf)).toEqual('69 $⁴²⁰');
        expect(partsOf).toEqual([
          { type: 'integer', value: '69' },
          {
            partsOf: [
              {
                base: 'currency',
                type: 'unit',
                originalValue: 'usd',
                value: '$',
              },
              { value: '⁴²⁰', type: 'unit-exponent', originalValue: '420' },
            ],
            type: 'unit',
            value: '$⁴²⁰',
          },
        ]);
      });
      it('$1,000,000,000 = 1 trillion', () => {
        const partsOf = formatNumber(locale, usd, F(1000000000000));
        expect(partsOf).toEqual([
          { type: 'currency', value: '$' },
          { type: 'integer', value: '1' },
          { type: 'compact', value: 'T' },
        ]);
        expect(numberAsString(partsOf)).toEqual('$1T');
      });

      it('100 usd/day = 100 $ per day', () => {
        const partsOf = formatNumber('en-US', usdPerDay, F(100));
        expect(numberAsString(partsOf)).toEqual('100 $ per day');
        expect(partsOf).toEqual([
          { type: 'integer', value: '100' },
          {
            partsOf: [
              {
                base: 'currency',
                originalValue: '$',
                type: 'unit',
                value: '$',
              },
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

      it('100/eur = 100 per euro', () => {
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

      it('$1,000,000,000/day = 1 trillion per day', () => {
        const partsOf = formatNumber(locale, usdPerDay, F(1000000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'compact', value: 'T' },
          {
            partsOf: [
              {
                base: 'currency',
                originalValue: '$',
                type: 'unit',
                value: '$',
              },
              { type: 'unit-literal', value: ' ' },
              { type: 'unit-group', value: 'per' },
              { type: 'unit-literal', value: ' ' },
              { base: 'second', type: 'unit', value: 'day' },
            ],
            type: 'unit',
            value: '$ per day',
          },
        ]);
        expect(numberAsString(partsOf)).toEqual('1T $ per day');
      });
      it('10,000 usd/day = 10K $ per day', () => {
        const partsOf = formatNumber('en-US', usdPerDay, F(10000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '10' },
          { type: 'compact', value: 'K' },
          {
            partsOf: [
              {
                base: 'currency',
                originalValue: '$',
                type: 'unit',
                value: '$',
              },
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
      it('90,000 usd/day = 90K $ per day', () => {
        const partsOf = formatNumber(locale, usdPerDay, F(90000));
        expect(numberAsString(partsOf)).toEqual('90K $ per day');
      });

      it('1,000,000,000 usd = 1 T$', () => {
        const partsOf = formatNumber(locale, U(u('usd')), F(1000000000000));
        expect(numberAsString(partsOf)).toEqual('1 T$');
      });
      it('1,000,000 meters = 1 G$', () => {
        const partsOf = formatNumber(locale, U(u('usd')), F(1000000000));
        expect(numberAsString(partsOf)).toEqual('1 G$');
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          {
            partsOf: [
              { type: 'unit-prefix', value: 'G' },
              {
                base: 'currency',
                originalValue: 'usd',
                type: 'unit',
                value: '$',
              },
            ],
            type: 'unit',
            value: 'G$',
          },
        ]);
      });
    });
    describe('user defined units', () => {
      it('1/1000 kbananas = 1 banana', () => {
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
      it('1 kilobananas = 1 kilobanana', () => {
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

      it('1000 bananas = 1 thousand bananas', () => {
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

      it('1 kilobanana = 1 kilobanana', () => {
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
      it('90,000 bananas = 90 thousand bananas', () => {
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
      it('1/90000 bananas = 0 bananas', () => {
        const partsOf = formatNumber(locale, U(u('banana')), F(1, 90000));
        expect(numberAsString(partsOf)).toEqual('0 bananas');
        expect(partsOf).toEqual([
          { type: 'integer', value: '0' },
          { type: 'literal', value: ' ' },
          { type: 'unit', value: 'bananas' },
        ]);
      });
      it('1/100 bananas = 0.01 bananas', () => {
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
      it('69 bananas^420 = 69 bananas⁴²⁰', () => {
        const partsOf = formatNumber(
          locale,
          U('banana', { exp: F(420) }),
          F(69)
        );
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
      it('1,000,000,000 bananas = 1 trillion bananas', () => {
        const partsOf = formatNumber(locale, U(u('banana')), F(1000000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'trillion' },
          { type: 'literal', value: ' ' },
          { type: 'unit', value: 'bananas' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 trillion bananas');
      });

      it('1,000,000,000 banana/day = 1T bananas per day', () => {
        const partsOf = formatNumber(locale, bananasPerDay, F(1000000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'compact', value: 'T' },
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
        expect(numberAsString(partsOf)).toEqual('1T bananas per day');
      });
      it('10 banana/day = 10 bananas per day', () => {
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
      it('100/banana = 100 per banana', () => {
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
      it('90,000 banana/day = 90 banana/day', () => {
        const partsOf = formatNumber(locale, bananasPerDay, F(90000));
        expect(numberAsString(partsOf)).toEqual('90K bananas per day');
      });

      it('1,000,000,000 meters = 1 trillion bananas', () => {
        const partsOf = formatNumber(locale, U(u('banana')), F(1000000000000));
        expect(numberAsString(partsOf)).toEqual('1 trillion bananas');
      });
      it('1,000,000 meters = 1 billion bananas', () => {
        const partsOf = formatNumber(locale, U(u('banana')), F(1000000000));
        expect(numberAsString(partsOf)).toEqual('1 billion bananas');
      });
    });

    describe('precision with units', () => {
      it('$100,000,000,000,000,000,000,000,000,000,000,000 = $100×10³³', () => {
        const partsOf = formatNumber(
          locale,
          usd,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('$100×10³³');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 meters = 100 ×10³³ meters', () => {
        const partsOf = formatNumber(
          locale,
          U(u('meter')),
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100 ×10³³ meters');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 banana = 100×10³³ bananas', () => {
        const partsOf = formatNumber(
          locale,
          U(u('banana')),
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100×10³³ bananas');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 per bananas = 100 per ×10³³ banana', () => {
        const partsOf = formatNumber(
          locale,
          perBanana,
          F(100000000000000000000000000000000000)
        );
        expect(partsOf).toEqual([
          { type: 'integer', value: '100' },
          {
            partsOf: [
              { type: 'unit-literal', value: ' ' },
              { type: 'unit-group', value: 'per' },
              { type: 'unit-literal', value: ' ' },
              { originalValue: '1e+33', type: 'unit-exponent', value: '×10³³' },
              { type: 'unit-literal', value: ' ' },
              { base: 'user-defined-unit', type: 'unit', value: 'banana' },
            ],
            type: 'unit',
            value: 'per ×10³³ banana',
          },
        ]);
        expect(numberAsString(partsOf)).toEqual('100 per ×10³³ banana');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 banana per day = 100×10³³ bananas per day', () => {
        const partsOf = formatNumber(
          locale,
          bananasPerDay,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100×10³³ bananas per day');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 meters per second = 100×10³³ m per second', () => {
        const partsOf = formatNumber(
          locale,
          metersPerSecond,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100×10³³ m per second');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 $ per day = 100×10³³ $ per day', () => {
        const partsOf = formatNumber(
          locale,
          usdPerDay,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100×10³³ $ per day');
      });

      it('$1/100,000,000,000,000,000,000,000,000,000,000,000 = $0', () => {
        const partsOf = formatNumber(
          locale,
          usd,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('$0');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 meter = 10 ×10⁻³⁶ meters', () => {
        const partsOf = formatNumber(
          locale,
          U(u('meter')),
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('10 ×10⁻³⁶ meters');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 banana = 0 bananas', () => {
        const partsOf = formatNumber(
          locale,
          U(u('banana')),
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('0 bananas');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 per banana = 10 per ×10⁻³⁶ banana', () => {
        const partsOf = formatNumber(
          locale,
          perBanana,
          F(1, 100000000000000000000000000000000000)
        );
        expect(partsOf).toEqual([
          { type: 'integer', value: '10' },
          {
            partsOf: [
              { type: 'unit-literal', value: ' ' },
              { type: 'unit-group', value: 'per' },
              { type: 'unit-literal', value: ' ' },
              {
                originalValue: '1e-36',
                type: 'unit-exponent',
                value: '×10⁻³⁶',
              },
              { type: 'unit-literal', value: ' ' },
              { base: 'user-defined-unit', type: 'unit', value: 'banana' },
            ],
            type: 'unit',
            value: 'per ×10⁻³⁶ banana',
          },
        ]);
        expect(numberAsString(partsOf)).toEqual('10 per ×10⁻³⁶ banana');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 banana/day = 10E-36 banana per day', () => {
        const partsOf = formatNumber(
          locale,
          bananasPerDay,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('0 bananas per day');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 m/s = 0 m per second', () => {
        const partsOf = formatNumber(
          locale,
          metersPerSecond,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('0 m per second');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 usd/day = 0 usd per day', () => {
        const partsOf = formatNumber(
          locale,
          usdPerDay,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('0 $ per day');
      });
    });

    describe('international', () => {
      it('[fr] 100,000 eur = 100 k €', () => {
        const partsOf = formatNumber(
          'fr-FR',
          { type: 'units', args: [parseUnit('eur')] },
          F(100000)
        );
        expect(numberAsString(partsOf).replace(/\s/g, ' ')).toEqual(
          '100 k €'.replace(/\s/g, ' ')
        );
      });

      it('[de] 100,000 eur = 100.000 €', () => {
        const partsOf = formatNumber(
          'de-DE',
          { type: 'units', args: [parseUnit('eur')] },
          F(100000)
        );
        expect(numberAsString(partsOf).replace(/\s/g, ' ')).toEqual(
          '100.000 €'.replace(/\s/g, ' ')
        );
      });

      it('[uk] 100,000 gbp = £100K', () => {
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
    });

    it.todo('scientific notation formatting rules');
  });
  describe('rules overwrite', () => {
    it('0.(3) with different fractionDigits', () => {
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
  });
});
