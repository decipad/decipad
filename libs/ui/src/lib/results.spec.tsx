import Fraction from '@decipad/fraction';
import { DateResult, NumberResult, TimeUnitsResult } from '../atoms';
import {
  ColumnResult,
  InlineColumnResult,
  RangeResult,
  TableResult,
} from '../organisms';
import {
  getResultComponent,
  DefaultResult,
  FunctionResult,
  ResultProps,
  InlineTableResult,
  Variant,
  ResultComponent,
} from './results';

it('matches number result type', () => {
  expect(
    getResultComponent({
      type: { kind: 'number', unit: null },
      value: new Fraction(1),
    })
  ).toBe(NumberResult);
});

it('matces scalar result type', () => {
  expect(
    getResultComponent({
      type: { kind: 'boolean' },
      value: true,
    })
  ).toBe(DefaultResult);
  expect(
    getResultComponent({
      type: { kind: 'string' },
      value: true,
    })
  ).toBe(DefaultResult);
});

it('matches date result type', () => {
  expect(
    getResultComponent({ type: { kind: 'date', date: 'day' }, value: 0n })
  ).toBe(DateResult);
});

it('matches range result type', () => {
  expect(
    getResultComponent({
      type: { kind: 'range', rangeOf: { kind: 'string' } },
      value: ['a', 'b'],
    })
  ).toBe(RangeResult);
});

describe('column result', () => {
  const result: ResultProps<'column'> = {
    type: {
      kind: 'column',
      cellType: { kind: 'string' },
      columnSize: 1,
      indexedBy: 'foo',
    },
    value: ['a'],
  };

  it.each<[Variant, ResultComponent<'column'>]>([
    ['block', ColumnResult],
    ['inline', InlineColumnResult],
  ])('matches %s result type', (variant, Component) => {
    expect(getResultComponent({ ...result, variant })).toBe(Component);
  });
});

describe('table result', () => {
  const result: ResultProps<'table'> = {
    type: {
      kind: 'table',
      columnNames: ['A'],
      columnTypes: [{ kind: 'string' }],
      indexName: 'foo',
      tableLength: 1,
    },
    value: [['a']],
  };

  it.each<[Variant, ResultComponent<'table'>]>([
    ['block', TableResult],
    ['inline', InlineTableResult],
  ])('matches %s result type', (variant, Component) => {
    expect(getResultComponent({ ...result, variant })).toBe(Component);
  });
});

it('matches time units result type', () => {
  expect(
    getResultComponent({
      type: { kind: 'time-quantity', timeUnits: ['day'] },
      value: [['year', 0n]],
    })
  ).toBe(TimeUnitsResult);
});

it('matches function result type', () => {
  expect(getResultComponent({ type: { kind: 'function' }, value: [] })).toBe(
    FunctionResult
  );
});
