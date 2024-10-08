import DeciNumber from '@decipad/number';
import { Value } from './Value';

export interface TrendValue extends Value {
  first: DeciNumber | undefined;
  last: DeciNumber | undefined;
  diff: DeciNumber | undefined;
}

export const isTrendValue = (value: unknown): value is TrendValue =>
  value != null &&
  typeof value === 'object' &&
  (value as TrendValue).first !== undefined &&
  (value as TrendValue).last !== undefined &&
  (value as TrendValue).diff !== undefined;
