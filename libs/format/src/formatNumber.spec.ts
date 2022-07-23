import FFraction from '@decipad/fraction';
import { parseUnit } from '@decipad/language';
import Fraction from 'fraction.js/bigfraction';
import * as CurrencyUnits from '../../language/src/units/currency-units';
import { formatNumber, numberAsString } from './formatNumber';
import {
  bananasPerDay,
  F,
  makeFractionUnitTuple,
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
const toolTip = { maximumFractionDigits: 5 };

describe('formatNumber', () => {
  describe('default rules', () => {
    describe('unitless', () => {
      it('10 = 10', () => {
        const { partsOf } = formatNumber(locale, null, F(10));
        expect(partsOf).toEqual([{ type: 'integer', value: '10' }]);
        expect(numberAsString(partsOf)).toEqual('10');
      });

      it('π = 3.14 [3.14159]', () => {
        const pi = F(355, 113);
        const deciNumber = formatNumber(locale, null, pi);
        expect(numberAsString(deciNumber.partsOf)).toEqual('3.14');
        expect(deciNumber.isPrecise).toBe(false);
        expect(
          numberAsString(formatNumber(locale, null, pi, toolTip).partsOf)
        ).toEqual('3.14159');
      });

      it('e = 2.71 [2.71828]', () => {
        const euler = F(1264, 465);
        const { partsOf } = formatNumber(locale, null, euler);
        expect(numberAsString(partsOf)).toEqual('2.72');
        expect(
          numberAsString(formatNumber(locale, null, euler, toolTip).partsOf)
        ).toEqual('2.71828');
      });

      it('-10 = -10', () => {
        const { isPrecise, partsOf } = formatNumber(locale, null, F(-10));
        expect(partsOf).toEqual([
          { type: 'minusSign', value: '-' },
          { type: 'integer', value: '10' },
        ]);
        expect(numberAsString(partsOf)).toEqual('-10');
        expect(isPrecise).toBe(true);
      });

      it('1.001 = 1 [1.001]', () => {
        const { isPrecise, partsOf } = formatNumber(locale, null, F(1000, 999));
        expect(numberAsString(partsOf)).toEqual('1');
        expect(partsOf).toEqual([
          {
            type: 'integer',
            value: '1',
          },
        ]);
        expect(formatNumber(locale, null, F(1000, 999), toolTip)).toEqual({
          isPrecise: false,
          value: 1.001001001001001,
          partsOf: [
            { type: 'integer', value: '1' },
            { type: 'decimal', value: '.' },
            { type: 'fraction', value: '001' },
          ],
        });
        expect(isPrecise).toBe(false);
      });

      it('1.11111 = 1.11 [1.11111]', () => {
        const { isPrecise, partsOf } = formatNumber(locale, null, F(10, 9));
        expect(partsOf).toEqual([
          {
            type: 'integer',
            value: '1',
          },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '11' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1.11');
        expect(formatNumber(locale, null, F(10, 9), toolTip).partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '11111' },
        ]);
        expect(isPrecise).toBe(false);
      });

      it('0.(3) = 0.33', () => {
        const { isPrecise, partsOf } = formatNumber(locale, null, F(1, 3));
        expect(partsOf).toEqual([
          {
            type: 'integer',
            value: '0',
          },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '33' },
        ]);
        expect(numberAsString(partsOf)).toEqual('0.33');
        expect(isPrecise).toBe(false);
      });

      it('1/27.932.716.234.532.345.672.234.567 = 35.8×10⁻²⁷', () => {
        const { isPrecise, partsOf } = formatNumber(
          locale,
          null,
          F(1n, 27932716234532345672234567n)
        );
        expect(numberAsString(partsOf)).toEqual('35.8×10⁻²⁷');
        expect(partsOf).toEqual([
          { type: 'integer', value: '35' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '8' },
          { originalValue: 'E', type: 'exponentSeparator', value: '×10' },
          { originalValue: '-', type: 'exponentMinusSign', value: '⁻' },
          { originalValue: '27', type: 'exponentInteger', value: '²⁷' },
        ]);
        expect(isPrecise).toBe(false);
      });

      it('1,000 in 56 parts = 17.86 [17.85714]', () => {
        const { isPrecise, partsOf } = formatNumber(locale, null, F(1000, 56));
        expect(partsOf).toEqual([
          { type: 'integer', value: '17' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '86' },
        ]);
        expect(numberAsString(partsOf)).toEqual('17.86');
        expect(formatNumber(locale, null, F(1000, 56), toolTip)).toEqual({
          isPrecise: false,
          value: 17.857142857142858,
          partsOf: [
            { type: 'integer', value: '17' },
            { type: 'decimal', value: '.' },
            { type: 'fraction', value: '85714' },
          ],
        });
        expect(isPrecise).toBe(false);
      });

      it('1/100 = 0.01', () => {
        const { isPrecise, partsOf } = formatNumber(locale, null, F(1, 100));
        expect(partsOf).toEqual([
          { type: 'integer', value: '0' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '01' },
        ]);
        expect(numberAsString(partsOf)).toEqual('0.01');
        expect(isPrecise).toBe(true);
      });

      it('1,000,000 = 1 million', () => {
        const { partsOf } = formatNumber(locale, null, F(1000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'million' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 million');
      });

      it('1,000,001 = 1 million', () => {
        const { isPrecise, value, partsOf } = formatNumber(
          locale,
          null,
          F(1000001)
        );
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'million' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 million');
        expect(value).toBe(1000001);
        expect(isPrecise).toBe(true);
      });

      it('1,010,000 = 1.01 million', () => {
        const { partsOf } = formatNumber(locale, null, F(1010000));
        expect(numberAsString(partsOf)).toEqual('1.01 million');
      });

      it('1,000,567 = 1 million [1,000,567]', () => {
        const { partsOf } = formatNumber(locale, null, F(1000567));
        expect(numberAsString(partsOf)).toEqual('1 million');
        expect(formatNumber(locale, null, F(1000567), toolTip)).toEqual({
          isPrecise: true,
          partsOf: [
            { type: 'integer', value: '1' },
            { type: 'group', value: ',' },
            { type: 'integer', value: '000' },
            { type: 'group', value: ',' },
            { type: 'integer', value: '567' },
          ],
          value: 1000567,
        });
      });

      it('1,000,000,000 = 1 billion', () => {
        const { partsOf } = formatNumber(locale, null, F(1000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'billion' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 billion');
      });

      it('1,000,000,000 = 1 trillion', () => {
        const { partsOf } = formatNumber(locale, null, F(1000000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'trillion' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 trillion');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 = 100×10⁻³³', () => {
        const { partsOf } = formatNumber(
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
        const { partsOf } = formatNumber(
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
        const { partsOf } = formatNumber(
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
        const { isPrecise, value, partsOf } = formatNumber(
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
        expect(value).toEqual(1e-35);
        expect(isPrecise).toEqual(false);
      });
    });

    describe('known units', () => {
      it('1/1000 km = 0 km [0.001 km]', () => {
        const [value, unit] = makeFractionUnitTuple(F(1, 1000), 'km');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('0 km');

        expect(formatNumber(locale, unit, value, toolTip)).toEqual({
          isPrecise: true,
          partsOf: [
            { type: 'integer', value: '0' },
            { type: 'decimal', value: '.' },
            { type: 'fraction', value: '001' },
            {
              partsOf: [
                { type: 'unit-prefix', value: 'k' },
                { base: 'length', type: 'unit', value: 'm' },
              ],
              type: 'unit',
              value: 'km',
            },
          ],
          value: 0.001,
        });
      });

      it('23/2 km = 11.5 km', () => {
        const [value, unit] = makeFractionUnitTuple(F(23, 2), 'km');
        const { partsOf } = formatNumber(locale, unit, value);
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

      it('69 m^420 in ft^420 = 3569.15 ft^204', () => {
        const [value, unit] = makeFractionUnitTuple(
          F({
            s: 1n,
            n: 1158599400386353787391341320859783096291643208506792589783578167451166660656680041931644741957759954362252985125806803357892303871467013882823658276497874415235931828073019341668370731040105939034390724355135684919733303913471085079588098476247647539436434001774471991660034135303856459138537988852406176124967715195368370210479291187129751933215879214957082423429581385762868422322030174550786676045811387738836075601620308354443680582039194889519852833566573724682948434505706499901343239775026299359036951049266393138218850566896989569994946488243012551464293423954004070321598510829658736381093205829725315512549825121853508620713563442786812327143570675644672818966210123797222659202395692606745856127205015250369642619130308682998145537871920359326094947990310885149646671812265447263672779360679480630004948865227179987276627328132336779142885774263049825094640254974365234375000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000n,
            d: 3246149588547966442830098168207635181510553701652342445190408355159473823099147795964345884420617275321330479371287399543594807607611033046831330323781257185934381412655878355674446190895440664953872908769228055382650582181451090466374013332769287322207687201322818880250475797728202733368045047900498409893342886897411560478996118645676324263528600523839826014708048475206815551227614339549391199923738265242027681611880978035487319580471124040461924837602594531262381137167959516323256184675937988944065864708173298551488723290236365072519349692756863044823147261190338441386862862440643214676737966268101787871930382270677151484112082155573968315189225146083147387479964158736435765447388231668192092854561677617511460877120370230580926197947986794869764427495339337125931143337535953851634241952657621209631969949218655385081445882631106309023397661729925892211474071887137792447433071162875103738635832568387533439920770391392381550561036746741912185854467851928653442959531259050933087505065379506388933111732304320627378077356036626309341430635223680440263973122331802309331867n,
          }).mul(F(10).pow(F(215))),
          'ft^420'
        );
        const { partsOf } = formatNumber(locale, unit, value);
        // maths might be wrong.... but its a placeholder test case for now
        expect(numberAsString(partsOf)).toEqual('3569.15 ft^204');
      });

      it('90,000 m = 90 thousand m', () => {
        const [value, unit] = makeFractionUnitTuple(F(90000), 'm');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('90 thousand m');
      });

      it('15,000 km = 15 thousand kilometers', () => {
        const [value, unit] = makeFractionUnitTuple(F(15000), 'kilometer');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('15 thousand kilometers');
      });

      it('15,000 weeks = 15 thousand weeks', () => {
        const [value, unit] = makeFractionUnitTuple(F(15000), 'week');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('15 thousand weeks');
      });

      it('1/1500 weeks = 0 weeks [0.00066 weeks]', () => {
        const [value, unit] = makeFractionUnitTuple(F(1, 1500), 'week');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('0 weeks');
        expect(formatNumber(locale, unit, value, toolTip)).toEqual({
          isPrecise: false,
          partsOf: [
            { type: 'integer', value: '0' },
            { type: 'decimal', value: '.' },
            { type: 'fraction', value: '00067' },
            {
              partsOf: [{ base: 'second', type: 'unit', value: 'weeks' }],
              type: 'unit',
              value: 'weeks',
            },
          ],
          value: 0.0006666666666666666,
        });
      });

      it('90.000 m/day = 90K meters per day', () => {
        const { partsOf } = formatNumber(locale, metersPerDay, F(90000));
        expect(numberAsString(partsOf)).toEqual('90K meters per day');
      });

      it('0.45359 kg = 0.45 kg', () => {
        const [value, unit] = makeFractionUnitTuple(
          new Fraction(0.45359),
          'kg'
        );
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('0.45 kg');
      });

      it('0.01 liter/meter = 0.01 liters per meter', () => {
        const { partsOf } = formatNumber(
          locale,
          {
            type: 'units',
            args: [parseUnit('liter'), u('meter', { exp: new FFraction(-1) })],
          },
          F(1, 100)
        );
        expect(numberAsString(partsOf)).toEqual('0.01 liters per meter');
        expect(partsOf).toEqual([
          { type: 'integer', value: '0' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '01' },
          {
            partsOf: [
              { base: 'volume', type: 'unit', value: 'liters' },
              { type: 'unit-literal', value: ' ' },
              { type: 'unit-group', value: 'per' },
              { type: 'unit-literal', value: ' ' },
              { base: 'length', type: 'unit', value: 'meter' },
            ],
            type: 'unit',
            value: 'liters per meter',
          },
        ]);
      });

      it('1/90000 meters = 0 m', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1, 90000), 'm');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('0 m');
      });
      it('1/100 meters = 0.01 m', () => {
        const [value, unit] = makeFractionUnitTuple(F(1, 100), 'm');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('0.01 m');
      });
      it('1/100 km = 0.01 km', () => {
        const [value, unit] = makeFractionUnitTuple(F(1, 100), 'km');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('0.01 km');
      });

      it('69 m^420 = 69 m⁴²⁰', () => {
        const { partsOf } = formatNumber(
          locale,
          U('m', { exp: F(420) }),
          F(69)
        );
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
        const { partsOf } = formatNumber(
          locale,
          U('m', { exp: F(-420) }),
          F(69)
        );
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
      it('1,000,000,000 meters = 1 trillion meters', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000000000000), 'meters');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('1 trillion meters');
      });
      it('1,000,000 meters = 1 billion meters', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000000000), 'meter');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('1 billion meters');
      });

      it('1,000,000,000 meters/day = 1T meters per day', () => {
        const { partsOf } = formatNumber(
          locale,
          metersPerDay,
          F(1000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('1T meters per day');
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
      });

      it('10 meter/day = 10 meters per day', () => {
        const { partsOf } = formatNumber('en-US', metersPerDay, F(10));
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
        const { partsOf } = formatNumber('en-US', perDay, F(100));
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
          const { partsOf } = formatNumber(
            locale,
            { type: 'units', args: [parseUnit(fx)] },
            F(100000)
          );
          expect(partsOf.map((x) => x.type)).toContain('currency');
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
              .partsOf.filter((x) => x.type === 'currency')
              .map((x) => x.value)[0]
          );
        }
      );
    });

    describe('currencies', () => {
      it('1 usd = $1', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(partsOf).toEqual([
          { type: 'currency', value: '$' },
          { type: 'integer', value: '1' },
        ]);
        expect(numberAsString(partsOf)).toEqual('$1');
      });

      it('-100 usd = -$100', () => {
        const [nr, unit] = makeFractionUnitTuple(F(-100), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(partsOf).toEqual([
          { type: 'minusSign', value: '-' },
          { type: 'currency', value: '$' },
          { type: 'integer', value: '100' },
        ]);
        expect(numberAsString(partsOf)).toEqual('-$100');
      });

      it('11.5 gbp = £11.5', () => {
        const [nr, unit] = makeFractionUnitTuple(F(23, 2), 'gbp');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('£11.5');
      });

      it('$11.5/day = $11.5 per day', () => {
        const { partsOf } = formatNumber(locale, usdPerDay, F(23, 2));
        expect(numberAsString(partsOf)).toEqual('$11.5 per day');
      });

      it('$11.5k/day = $11.5K per day', () => {
        const { partsOf } = formatNumber(locale, usdPerDay, F(23000, 2));
        expect(numberAsString(partsOf)).toEqual('$11.5K per day');
      });

      it('100 usd = $100', () => {
        const { partsOf } = formatNumber('en-US', usd, F(100));
        expect(partsOf).toEqual([
          { type: 'currency', value: '$' },
          { type: 'integer', value: '100' },
        ]);
        expect(numberAsString(partsOf)).toEqual('$100');
      });

      it('100,000 gbp = £100K', () => {
        const [nr, unit] = makeFractionUnitTuple(F(100000), 'gbp');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(partsOf).toEqual([
          { type: 'currency', value: '£' },
          { type: 'integer', value: '100' },
          { type: 'compact', value: 'K' },
        ]);
        expect(numberAsString(partsOf)).toEqual('£100K');
      });

      it('100,100 gbp = £101K', () => {
        const [nr, unit] = makeFractionUnitTuple(F(100100), 'gbp');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('£100.1K');
      });

      it('100,000 eur = €100K', () => {
        const [nr, unit] = makeFractionUnitTuple(F(100000), 'eur');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(partsOf).toEqual([
          { type: 'currency', value: '€' },
          { type: 'integer', value: '100' },
          { type: 'compact', value: 'K' },
        ]);
        expect(numberAsString(partsOf)).toEqual('€100K');
      });

      it('100,000 yen = ¥100K', () => {
        const [nr, unit] = makeFractionUnitTuple(F(100000), 'JPY');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(partsOf).toEqual([
          { type: 'currency', value: '¥' },
          { type: 'integer', value: '100' },
          { type: 'compact', value: 'K' },
        ]);
        expect(numberAsString(partsOf)).toEqual('¥100K');
      });

      it('100,000,000 / 13 Euros = €7.69M', () => {
        const [nr, unit] = makeFractionUnitTuple(F(100000000, 13), 'eur');
        const { partsOf } = formatNumber(locale, unit, nr);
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
        const [nr, unit] = makeFractionUnitTuple(F(1404000), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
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
        const [nr, unit] = makeFractionUnitTuple(F(1000, 56), 'gbp');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(partsOf).toEqual([
          { type: 'currency', value: '£' },
          { type: 'integer', value: '17' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '86' },
        ]);
        expect(numberAsString(partsOf)).toEqual('£17.86');
      });

      it('$0.001 = $0 [$0.001]', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1, 1000), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(formatNumber(locale, unit, nr, toolTip)).toEqual({
          isPrecise: true,
          partsOf: [
            { type: 'currency', value: '$' },
            { type: 'integer', value: '0' },
            { type: 'decimal', value: '.' },
            { type: 'fraction', value: '001' },
          ],
          value: 0.001,
        });
        expect(numberAsString(partsOf)).toEqual('$0');
      });

      it('$0.001k = $1', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1, 1000), 'kilousd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('$1');
      });

      it('$0.01 = $0.01', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1, 100), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('$0.01');
      });

      it('1 centiusd = $0.01', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1), 'centiusd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('$0.01');
      });

      it('$1,000 = $1K', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('$1K');
      });

      it('0.01 euros = 0.01 eur', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1, 100), 'eur');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('€0.01');
      });

      it('1 k usd = $1K', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1), 'kusd');
        const { isPrecise, value, partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('$1K');
        expect(isPrecise).toBe(true);
        expect(value).toBe(1000);
      });

      it('$1000 = $1K', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('$1K');
      });
      it('69 $^420 = 69 $⁴²⁰', () => {
        // todo: no idea what this should be
        const { partsOf } = formatNumber(
          locale,
          U('usd', { exp: F(420) }),
          F(69)
        );
        expect(numberAsString(partsOf)).toEqual('69 $⁴²⁰');
      });
      it('$1,000,000,000 = $1T', () => {
        const { partsOf } = formatNumber(locale, usd, F(1000000000000));
        expect(partsOf).toEqual([
          { type: 'currency', value: '$' },
          { type: 'integer', value: '1' },
          { type: 'compact', value: 'T' },
        ]);
        expect(numberAsString(partsOf)).toEqual('$1T');
      });

      it('100 usd/day = $100 per day', () => {
        const { partsOf } = formatNumber('en-US', usdPerDay, F(100));
        expect(numberAsString(partsOf)).toEqual('$100 per day');
      });

      it('100/eur = 100 per euro', () => {
        const { partsOf } = formatNumber('en-US', perEuros, F(100));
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

      it('$1,000,000,000/day = $1T per day', () => {
        const { partsOf } = formatNumber(locale, usdPerDay, F(1000000000000));
        expect(numberAsString(partsOf)).toEqual('$1T per day');
      });
      it('10,000 usd/day = $10K per day', () => {
        const { partsOf } = formatNumber('en-US', usdPerDay, F(10000));
        expect(numberAsString(partsOf)).toEqual('$10K per day');
      });
      it('90,000 usd/day = $90K per day', () => {
        const { partsOf } = formatNumber(locale, usdPerDay, F(90000));
        expect(numberAsString(partsOf)).toEqual('$90K per day');
      });

      it('1,000,000,000,000 usd = $1T', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000000000000), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('$1T');
      });
      it('1,000,000,000 usd = $1B', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000000000), 'usd');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('$1B');
      });
    });

    describe('user defined units', () => {
      it('1/1000 kilobananas = 0 kilobananas', () => {
        const [value, unit] = makeFractionUnitTuple(F(1, 1000), 'kilobanana');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('0 kilobananas');
      });
      it('1 kilobanana = 1 kilobananas', () => {
        // todo: ideal world this would be 1 thousand bananas
        // but so many potential consequences rather not touch it
        const [value, unit] = makeFractionUnitTuple(F(1), 'kilobanana');
        const { partsOf } = formatNumber(locale, unit, value);
        expect(numberAsString(partsOf)).toEqual('1 kilobanana');
      });

      it('1000 bananas = 1 thousand bananas', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000), 'banana');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'thousand' },
          { type: 'literal', value: ' ' },
          { type: 'unit', value: 'bananas' },
        ]);
        expect(numberAsString(partsOf)).toEqual('1 thousand bananas');
      });

      it('90,000 bananas = 90 thousand bananas', () => {
        const [nr, unit] = makeFractionUnitTuple(F(90000), 'banana');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('90 thousand bananas');
        expect(partsOf).toEqual([
          { type: 'integer', value: '90' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'thousand' },
          { type: 'literal', value: ' ' },
          { type: 'unit', value: 'bananas' },
        ]);
      });
      it('1/90.000 bananas = 0 bananas [0.00001 bananas]', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1, 90000), 'banana');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('0 bananas');
        expect(
          numberAsString(formatNumber(locale, unit, nr, toolTip).partsOf)
        ).toEqual('0.00001 bananas');
      });

      it('1/100 bananas = 0.01 bananas', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1, 100), 'banana');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('0.01 bananas');
        expect(partsOf).toEqual([
          { type: 'integer', value: '0' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '01' },
          { type: 'literal', value: ' ' },
          { type: 'unit', value: 'bananas' },
        ]);
      });
      it('1/1000 bananas = 0 bananas', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1, 1000), 'banana');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('0 bananas');
      });
      it('69 bananas^420 = 69 bananas⁴²⁰', () => {
        const { partsOf } = formatNumber(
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
      it('1,000,000,000,000 bananas = 1 trillion bananas', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000000000000), 'banana');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('1 trillion bananas');
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'literal', value: ' ' },
          { type: 'compact', value: 'trillion' },
          { type: 'literal', value: ' ' },
          { type: 'unit', value: 'bananas' },
        ]);
      });

      it('1,000,000,000 banana/day = 1B bananas per day', () => {
        const { partsOf } = formatNumber(locale, bananasPerDay, F(1000000000));
        expect(partsOf).toEqual([
          { type: 'integer', value: '1' },
          { type: 'compact', value: 'B' },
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
        expect(numberAsString(partsOf)).toEqual('1B bananas per day');
      });
      it('10 banana/day = 10 bananas per day', () => {
        const { partsOf } = formatNumber('en-US', bananasPerDay, F(10));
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
        const { partsOf } = formatNumber('en-US', perBanana, F(100));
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
      it('90,000 banana/day = 90K banana per day', () => {
        const { partsOf } = formatNumber(locale, bananasPerDay, F(90000));
        expect(numberAsString(partsOf)).toEqual('90K bananas per day');
      });

      it('1,000,000 bananas = 1 billion bananas', () => {
        const [nr, unit] = makeFractionUnitTuple(F(1000000000), 'banana');
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('1 billion bananas');
      });
    });

    describe('precision with units', () => {
      it('$100,000,000,000,000,000,000,000,000,000,000,000 = $100 ×10³³', () => {
        const { partsOf } = formatNumber(
          locale,
          usd,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('$100×10³³');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 meters = 100×10³³ meters', () => {
        const [nr, unit] = makeFractionUnitTuple(
          F(100000000000000000000000000000000000),
          'meter'
        );
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('100×10³³ meters');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 banana = 100×10³³ bananas', () => {
        const [nr, unit] = makeFractionUnitTuple(
          F(100000000000000000000000000000000000),
          'banana'
        );
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('100×10³³ bananas');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 per bananas = 100×10³³ per banana', () => {
        const { partsOf } = formatNumber(
          locale,
          perBanana,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100×10³³ per banana');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 banana per day = 100×10³³ bananas per day', () => {
        const { partsOf } = formatNumber(
          locale,
          bananasPerDay,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100×10³³ bananas per day');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 meters per second = 100×10³³ m per second', () => {
        const { partsOf } = formatNumber(
          locale,
          metersPerSecond,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('100×10³³ m per second');
      });

      it('100,000,000,000,000,000,000,000,000,000,000,000 $ per day = $100×10³³ per day', () => {
        const { partsOf } = formatNumber(
          locale,
          usdPerDay,
          F(100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('$100×10³³ per day');
      });

      it('$1/100,000,000,000,000,000,000,000,000,000,000,000 = $0', () => {
        const { partsOf } = formatNumber(
          locale,
          usd,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('$0');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 meter = 10 ×10⁻³⁶ meters', () => {
        const [nr, unit] = makeFractionUnitTuple(
          F(1, 100000000000000000000000000000000000),
          'meter'
        );
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('0 meters');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 banana = 0 bananas', () => {
        const [nr, unit] = makeFractionUnitTuple(
          F(1, 100000000000000000000000000000000000),
          'banana'
        );
        const { partsOf } = formatNumber(locale, unit, nr);
        expect(numberAsString(partsOf)).toEqual('0 bananas');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 per banana = 0 per banana', () => {
        const { partsOf } = formatNumber(
          locale,
          perBanana,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('0 per banana');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 banana/day = 0 bananas per day', () => {
        const { partsOf } = formatNumber(
          locale,
          bananasPerDay,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('0 bananas per day');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 m/s = 10 ×10⁻³⁶ m per second', () => {
        const { partsOf } = formatNumber(
          locale,
          metersPerSecond,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('0 m per second');
      });

      it('1/100,000,000,000,000,000,000,000,000,000,000,000 usd/day = $0 per day', () => {
        const { partsOf } = formatNumber(
          locale,
          usdPerDay,
          F(1, 100000000000000000000000000000000000)
        );
        expect(numberAsString(partsOf)).toEqual('$0 per day');
      });
    });

    describe('international', () => {
      it('[fr] 100,000 eur = 100 k €', () => {
        const [nr, unit] = makeFractionUnitTuple(F(100000), 'eur');
        const { partsOf } = formatNumber('fr-FR', unit, nr);
        expect(numberAsString(partsOf).replace(/\s/g, ' ')).toEqual(
          '100 k €'.replace(/\s/g, ' ')
        );
      });

      it('[de] 100,000 eur = 100.000 €', () => {
        const [nr, unit] = makeFractionUnitTuple(F(100000), 'eur');
        const { partsOf } = formatNumber('de-DE', unit, nr);
        expect(numberAsString(partsOf).replace(/\s/g, ' ')).toEqual(
          '100.000 €'.replace(/\s/g, ' ')
        );
      });

      it('[uk] 100,000 gbp = £100K', () => {
        const [nr, unit] = makeFractionUnitTuple(F(100000), 'gbp');
        const { partsOf } = formatNumber('en-UK', unit, nr);
        expect(partsOf).toEqual([
          { type: 'currency', value: '£' },
          { type: 'integer', value: '100' },
          { type: 'compact', value: 'K' },
        ]);
        expect(numberAsString(partsOf)).toEqual('£100K');
      });
    });

    describe('percentages', () => {
      it('formats percentages', () => {
        expect(
          numberAsString(
            formatNumber(
              'en-US',
              null,
              F(1, 10),
              undefined,
              undefined,
              'percentage'
            ).partsOf
          )
        ).toMatchInlineSnapshot(`"10%"`);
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
      expect(partsOf2).toEqual({
        isPrecise: false,
        partsOf: [
          { type: 'integer', value: '0' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '33' },
        ],
        value: 0.3333333333333333,
      });
      expect(numberAsString(partsOf2.partsOf)).toEqual('0.33');
      expect(partsOf10).toEqual({
        isPrecise: false,
        partsOf: [
          { type: 'integer', value: '0' },
          { type: 'decimal', value: '.' },
          { type: 'fraction', value: '3333333333' },
        ],
        value: 0.3333333333333333,
      });
      expect(numberAsString(partsOf10.partsOf)).toEqual('0.3333333333');
    });
  });
});
