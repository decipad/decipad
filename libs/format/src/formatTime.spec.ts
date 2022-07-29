import { formatTime, fromTimeUnitToMs } from './formatTime';
import { F, makeFractionUnitTuple } from './testUtils';

describe('formatTime', () => {
  describe('fromTimeUnitToMs', () => {
    it('1 second = 1000 ms', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'second');
      const res = fromTimeUnitToMs(unit, value);
      expect(res.valueOf()).toEqual(1000);
    });
  });
  describe('formatTime', () => {
    it('1 second = 1000 ms', () => {
      const [value, unit] = makeFractionUnitTuple(F(1), 'second');
      const res = formatTime(unit, value);
      expect(res).toEqual();
    });
  });
});
