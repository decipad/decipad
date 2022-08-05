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
      expect(() => formatTime(unit, value)).toThrow();
    });
    it('1 second = 1s', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'second');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asStringPrecise: '1 second',
        asString: '1 second',
        partsOf: ['1s'],
        value: 1,
      });
    });

    it('1/1000 second = 0.001s', () => {
      const [value, unit] = makeFractionUnitTuple(F(1, 1000), 'second');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1 millisecond',
        asStringPrecise: '0.001 seconds',
        partsOf: ['1ms'],
        value: 0.001,
      });
    });

    it('1 millisecond = 0.001s', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'millisecond');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1 millisecond',
        asStringPrecise: '1 millisecond',
        partsOf: ['1ms'],
        value: 1,
      });
    });

    it('60 second = 1m', () => {
      const [value, unit] = makeFractionUnitTuple(F(60), 'second');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asStringPrecise: '60 seconds',
        asString: '1 minute',
        partsOf: ['1m'],
        value: 60,
      });
    });

    it('90 second = 1m 30s', () => {
      const [value, unit] = makeFractionUnitTuple(F(90), 'second');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asStringPrecise: '90 seconds',
        asString: '1 minute 30 seconds',
        partsOf: ['1m', '30s'],
        value: 90,
      });
    });

    it('1.5 hour = 1h 30m', () => {
      const [value, unit] = makeFractionUnitTuple(F(3, 2), 'hour');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1 hour 30 minutes',
        asStringPrecise: '1.5 hours',
        partsOf: ['1h', '30m'],
        value: 1.5,
      });
    });

    it('1.9 days = 1d 21h 36m', () => {
      const [value, unit] = makeFractionUnitTuple(F(19, 10), 'days');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1 day 21 hours 36 minutes',
        asStringPrecise: '1.9 days',
        partsOf: ['1d', '21h', '36m'],
        value: 1.9,
      });
    });

    it('2 weeks = 14 days', () => {
      const [value, unit] = makeFractionUnitTuple(F(2), 'weeks');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '14 days',
        asStringPrecise: '2 weeks',
        partsOf: ['14d'],
        value: 2,
      });
    });

    it('1.5 month = 1.5 months', () => {
      const [value, unit] = makeFractionUnitTuple(F(3, 2), 'months');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1.5 months',
        asStringPrecise: '1.5 months',
        partsOf: ['1.5mon'],
        value: 1.5,
      });
    });

    it('1500 months = 1 century 2 decades 5 years', () => {
      const [value, unit] = makeFractionUnitTuple(F(1500), 'months');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1 century 2 decades 5 years',
        asStringPrecise: '1500 months',
        partsOf: ['1cen', '2dec', '5yea'],
        value: 1500,
      });
    });

    it('12000 months = millennium', () => {
      const [value, unit] = makeFractionUnitTuple(F(12000), 'months');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1 millennium',
        asStringPrecise: '12000 months',
        partsOf: ['1mil'],
        value: 12000,
      });
    });

    it('18000 months = 1 millennium 5 centuries', () => {
      const [value, unit] = makeFractionUnitTuple(F(18000), 'months');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1 millennium 5 centuries',
        asStringPrecise: '18000 months',
        partsOf: ['1mil', '5cen'],
        value: 18000,
      });
    });
    it('17999 months = 1 millennium 4 centuries 9 decades 9 years 11 months', () => {
      const [value, unit] = makeFractionUnitTuple(F(17999), 'months');
      const res = formatTime(unit, value);
      expect(res).toEqual({
        asString: '1 millennium 4 centuries 9 decades 9 years 11 months',
        asStringPrecise: '17999 months',
        partsOf: ['1mil', '4cen', '9dec', '9yea', '11mon'],
        value: 17999,
      });
    });
    it('2 seconds in colon = 0:02', () => {
      const [value, unit] = makeFractionUnitTuple(F(2), 'seconds');
      const res = formatTime(unit, value, { colonNotation: true });
      expect(res).toEqual({
        asString: '0:02',
        asStringPrecise: '2 seconds',
        partsOf: ['0', ':02'],
        value: 2,
      });
    });

    it('2 seconds in compact = 2s', () => {
      const [value, unit] = makeFractionUnitTuple(F(2), 'seconds');
      const res = formatTime(unit, value, { compact: true });
      expect(res).toEqual({
        asString: '2 seconds',
        asStringPrecise: '2 seconds',
        partsOf: ['2s'],
        value: 2,
      });
    });

    it('1/1000000 seconds in subtime = ?', () => {
      const [value, unit] = makeFractionUnitTuple(F(1, 1000000), 'seconds');
      const res = formatTime(unit, value, { formatSubTime: true });
      expect(res).toEqual({
        asString: '1 microsecond',
        asStringPrecise: '0.000001 seconds',
        partsOf: ['1µs'],
        value: 0.000001,
      });
    });

    it('36 months in compact = 3 years', () => {
      const [value, unit] = makeFractionUnitTuple(F(36), 'months');
      const res = formatTime(unit, value, { compact: true });
      expect(res).toEqual({
        asString: '3 years',
        asStringPrecise: '36 months',
        partsOf: ['3yea'],
        value: 36,
      });
    });

    it('12 months = 1 years', () => {
      const [value, unit] = makeFractionUnitTuple(F(12), 'months');
      const res = formatTime(unit, value, { colonNotation: true });
      expect(res).toEqual({
        asString: '1 year',
        asStringPrecise: '12 months',
        partsOf: ['1yea'],
        value: 12,
      });
    });
  });
});
