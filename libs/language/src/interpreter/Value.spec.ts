import { parseUTCDate } from '../date';
import { Scalar, Column, Range, Date, TimeQuantity, fromJS } from './Value';

it('can get from JS for testing', () => {
  expect(fromJS(1)).toEqual(Scalar.fromValue(1));
  expect(fromJS([1, 2, 3])).toEqual(
    Column.fromValues([
      Scalar.fromValue(1),
      Scalar.fromValue(2),
      Scalar.fromValue(3),
    ])
  );
});

it('can represent a range', () => {
  expect(
    Range.fromBounds(Scalar.fromValue(0), Scalar.fromValue(10)).getData()
  ).toEqual([
    { d: 1, n: 0, s: 1 },
    { d: 1, n: 10, s: 1 },
  ]);

  const r = Range.fromBounds(fromJS(0), fromJS(10));
  expect(() => Range.fromBounds(r, r).getData()).toThrow();
});

const d = parseUTCDate;

it('can represent a date', () => {
  const date = Date.fromDateAndSpecificity(d('2020-01-04'), 'month');
  expect(date.getData()).toEqual(d('2020-01'));
});

it('can represent a time quantity', () => {
  const quantity = TimeQuantity.fromASTArgs([
    'year',
    10n,
    'quarter',
    3n,
    'minute',
    5n,
  ]);

  expect(Object.fromEntries(quantity.timeUnits.entries())).toEqual({
    year: 10,
    quarter: 3,
    minute: 5,
  });
});

it('can represent a column of dates', () => {
  const dates = Column.fromValues([
    Date.fromDateAndSpecificity(d('2021-02-15'), 'month'),
    Date.fromDateAndSpecificity(d('2021-06-15'), 'month'),
  ]);

  expect(dates.getData()).toEqual([d('2021-02'), d('2021-06')]);
});
