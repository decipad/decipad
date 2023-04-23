import DeciNumber from '@decipad/number';
import { getInstanceof } from '../utils';

export const coherceToFraction = (value: unknown): DeciNumber => {
  return getInstanceof(value, DeciNumber);
};
