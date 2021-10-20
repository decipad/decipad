import { getDateSequenceLength } from './sequence';
import { getUTCDateSpecificity, parseUTCDate } from '../date';

describe('date sequences', () => {
  it('infers sequences of dates', () => {
    const seqSize = (
      start: string,
      end: string,
      by: 'year' | 'quarter' | 'month' | 'day' | 'hour' | 'minute'
    ) => {
      const spec = getUTCDateSpecificity(start);
      return getDateSequenceLength(
        parseUTCDate(start),
        parseUTCDate(end),
        spec,
        by
      );
    };

    // Years
    expect(seqSize('2020', '2020', 'year')).toEqual(1);

    // Quarters
    expect(seqSize('2020-01', '2020-02', 'quarter')).toEqual(1);
    expect(seqSize('2020-01', '2020-03', 'quarter')).toEqual(1);
    expect(seqSize('2020-01', '2020-04', 'quarter')).toEqual(2);
    expect(seqSize('2020-01', '2020-05', 'quarter')).toEqual(2);
    expect(seqSize('2020-01', '2021-01', 'quarter')).toEqual(5);

    // Months
    expect(seqSize('2020-01', '2020-01', 'month')).toEqual(1);
    expect(seqSize('2020-01', '2020-03', 'month')).toEqual(3);

    // Days
    expect(seqSize('2021-01-01', '2022-01-01', 'day')).toEqual(366);
    expect(seqSize('2020-01-01', '2021-01-01', 'day')).toEqual(367);
    expect(seqSize('2021-02-01', '2021-03-01', 'day')).toEqual(29);

    // Time
    expect(seqSize('2021-02-01T10:30', '2021-02-02T10:30', 'hour')).toEqual(25);

    // Across DST
    expect(seqSize('2021-03-01T10:30', '2021-03-02T10:30', 'hour')).toEqual(25);
    expect(seqSize('2021-02-01T10:30', '2021-02-02T10:30', 'minute')).toEqual(
      60 * 24 + 1
    );
  });
});
