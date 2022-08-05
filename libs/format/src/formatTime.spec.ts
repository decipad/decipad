import { formatTime, fromTimeUnitToTimeBase } from './formatTime';
import { F, makeFractionUnitTuple } from './testUtils';

describe('formatTime', () => {
  describe('fromTimeUnitToTimeBase', () => {
    it('1 dog = ?', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'dog');
      const [u] = fromTimeUnitToTimeBase(unit, value);
      expect(u).toBeNull();
    });

    it('1 second = 1000 ms', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'second');
      const [u, res] = fromTimeUnitToTimeBase(unit, value);
      expect(res.valueOf()).toEqual(1000);
      expect(u?.args[0].baseQuantity).toBe('second');
    });
    it('1 year = 12 months', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'year');
      const [u, res] = fromTimeUnitToTimeBase(unit, value);
      expect(res.valueOf()).toEqual(12);
      expect(u?.args[0].baseQuantity).toBe('month');
    });
  });
  describe('formatTime', () => {
    it('1 banana is not formatted as time', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'banana');
      expect(() => formatTime('en-US', unit, value)).toThrow();
    });
    it('1 second = 1s', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'second');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '1 second',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'second', type: 'unit', value: 's' }] },
        ],
        value: 1,
      });
    });

    it('1/1000 second = 1 ms', () => {
      const [value, unit] = makeFractionUnitTuple(F(1, 1000), 'second');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '0.001 seconds',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'ms' }] },
        ],
        value: 0.001,
      });
    });

    it('1 millisecond = 1ms', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'millisecond');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '1 millisecond',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'ms' }] },
        ],
        value: 0.001,
      });
    });

    it('60 second = 1m', () => {
      const [value, unit] = makeFractionUnitTuple(F(60), 'second');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '60 seconds',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'm' }] },
        ],
        value: 60,
      });
    });

    it('90 second = 1m30s', () => {
      const [value, unit] = makeFractionUnitTuple(F(90), 'second');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '90 seconds',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'm' }] },
          { type: 'integer', value: '30' },
          { partsOf: [{ base: 'second', type: 'unit', value: 's' }] },
        ],
        value: 90,
      });
    });

    it('1.5 hour = 1h30m', () => {
      const [value, unit] = makeFractionUnitTuple(F(3, 2), 'hour');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '1.5 hours',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'h' }] },
          { type: 'integer', value: '30' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'm' }] },
        ],
        value: 5400,
      });
    });

    it('1.9 days = 1d21h36m', () => {
      const [value, unit] = makeFractionUnitTuple(F(19, 10), 'days');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '1.9 days',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'd' }] },
          { type: 'integer', value: '21' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'h' }] },
          { type: 'integer', value: '36' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'm' }] },
        ],
        value: 164160,
      });
    });

    it('2 weeks = 14 days', () => {
      const [value, unit] = makeFractionUnitTuple(F(2), 'weeks');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '2 weeks',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '14' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'd' }] },
        ],
        value: 1209600,
      });
    });

    it('1.5 month = 1.5mon', () => {
      const [value, unit] = makeFractionUnitTuple(F(3, 2), 'months');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '1.5 months',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1.5' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'mon' }] },
        ],
        value: 1.5,
      });
    });

    it('1500 months = 1cen2dec5yea', () => {
      const [value, unit] = makeFractionUnitTuple(F(1500), 'months');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '1500 months',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'cen' }] },
          { type: 'integer', value: '2' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'dec' }] },
          { type: 'integer', value: '5' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'yea' }] },
        ],
        value: 1500,
      });
    });

    it('12000 months = 1mil', () => {
      const [value, unit] = makeFractionUnitTuple(F(12000), 'months');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '12000 months',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'mil' }] },
        ],
        value: 12000,
      });
    });

    it('18000 months = 1 mil 5 cen', () => {
      const [value, unit] = makeFractionUnitTuple(F(18000), 'months');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '18000 months',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'mil' }] },
          { type: 'integer', value: '5' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'cen' }] },
        ],
        value: 18000,
      });
    });
    it('17999 months = 1 mil 4 cen 9 dec 9 yea 11 mon', () => {
      const [value, unit] = makeFractionUnitTuple(F(17999), 'months');
      const res = formatTime('en-US', unit, value);
      expect(res).toEqual({
        asStringPrecise: '17999 months',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'mil' }] },
          { type: 'integer', value: '4' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'cen' }] },
          { type: 'integer', value: '9' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'dec' }] },
          { type: 'integer', value: '9' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'yea' }] },
          { type: 'integer', value: '11' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'mon' }] },
        ],
        value: 17999,
      });
    });

    it('2 seconds in colon = 0:02', () => {
      const [value, unit] = makeFractionUnitTuple(F(2), 'seconds');
      const res = formatTime('en-US', unit, value, { colonNotation: true });
      expect(res).toEqual({
        asStringPrecise: '2 seconds',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '0' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'minute' }] },
          { type: 'literal', value: ':' },
          { type: 'integer', value: '02' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'second' }] },
        ],
        value: 2,
      });
    });

    it('1/1000000 seconds in subtime = 1µs', () => {
      const [value, unit] = makeFractionUnitTuple(F(1, 1000000), 'seconds');
      const res = formatTime('en-US', unit, value, { formatSubTime: true });
      expect(res).toEqual({
        asStringPrecise: '0.000001 seconds',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'second', type: 'unit', value: 'µs' }] },
        ],
        value: 0.000001,
      });
    });

    it('12 months = 1 years', () => {
      const [value, unit] = makeFractionUnitTuple(F(12), 'months');
      const res = formatTime('en-US', unit, value, { colonNotation: true });
      expect(res).toEqual({
        asStringPrecise: '12 months',
        isPrecise: true,
        partsOf: [
          { type: 'integer', value: '1' },
          { partsOf: [{ base: 'month', type: 'unit', value: 'yea' }] },
        ],
        value: 12,
      });
    });
  });
});
