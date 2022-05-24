import { Aggregator } from '../types';
import { average } from './average';

export const median: Aggregator = (input) => {
  const { type, value } = input;
  const elementCount = value.length;
  if (elementCount < 1) {
    return undefined;
  }
  const halfLength = (value.length - 1) / 2;
  if (elementCount % 2 === 1) {
    // odd, just return the element in the middle
    return { type, value: value[Math.floor(halfLength)] };
  }
  const centerLeftIndex = Math.floor(halfLength);
  const centerElements = [value[centerLeftIndex], value[centerLeftIndex + 1]];
  return average({ type, value: centerElements });
};
