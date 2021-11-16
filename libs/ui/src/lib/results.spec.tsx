import { Type } from '@decipad/language';

import { ColumnResult } from './Editor/Blocks/Result/ColumnResult';
import { DateResult } from './Editor/Blocks/Result/DateResult';
import { InlineColumnResult } from '../organisms/InlineColumnResult/InlineColumnResult';
import { NumberResult } from './Editor/Blocks/Result/NumberResult';
import { RangeResult } from './Editor/Blocks/Result/RangeResult';
import { TimeUnitsResult } from './Editor/Blocks/Result/TimeUnitsResult';

import {
  DefaultResult,
  getResultTypeComponent,
  FunctionResult,
} from './results';

it('matches number result type', () => {
  const props = {
    value: undefined,
    type: { type: 'number' } as Type,
  };
  expect(getResultTypeComponent({ ...props, variant: 'inline' })).toBe(
    NumberResult
  );
  expect(getResultTypeComponent({ ...props, variant: 'block' })).toBe(
    NumberResult
  );
});

it('matches date result type', () => {
  const props = {
    value: undefined,
    type: { date: 'day' } as Type,
  };
  expect(getResultTypeComponent({ ...props, variant: 'inline' })).toBe(
    DateResult
  );
  expect(getResultTypeComponent({ ...props, variant: 'block' })).toBe(
    DateResult
  );
});

it('matches column result type', () => {
  const props = {
    value: [10, 20, 30],
    type: { columnSize: 3 } as Type,
  };
  expect(getResultTypeComponent({ ...props, variant: 'inline' })).toBe(
    InlineColumnResult
  );
  expect(getResultTypeComponent({ ...props, variant: 'block' })).toBe(
    ColumnResult
  );
});

it('matches function result type', () => {
  const props = {
    value: undefined,
    type: { functionness: true } as Type,
  };
  expect(getResultTypeComponent({ ...props, variant: 'inline' })).toBe(
    FunctionResult
  );
  expect(getResultTypeComponent({ ...props, variant: 'block' })).toBe(
    FunctionResult
  );
});

it('matches time units result type', () => {
  const props = {
    value: undefined,
    type: { timeUnits: ['day'] } as Type,
  };
  expect(getResultTypeComponent({ ...props, variant: 'inline' })).toBe(
    TimeUnitsResult
  );
  expect(getResultTypeComponent({ ...props, variant: 'block' })).toBe(
    TimeUnitsResult
  );
});

it('matches range result type', () => {
  const props = {
    value: undefined,
    type: { rangeOf: { type: 'number' } } as Type,
  };
  expect(getResultTypeComponent({ ...props, variant: 'inline' })).toBe(
    RangeResult
  );
  expect(getResultTypeComponent({ ...props, variant: 'block' })).toBe(
    RangeResult
  );
});

it('matches any other types with a default result type', () => {
  const props = {
    value: undefined,
    type: { type: 'boolean' } as Type,
  };
  expect(getResultTypeComponent({ ...props, variant: 'inline' })).toBe(
    DefaultResult
  );
  expect(getResultTypeComponent({ ...props, variant: 'block' })).toBe(
    DefaultResult
  );
});
