import { Aggregator } from '../types';
import { max } from './max';
import { min } from './min';

export const span: Aggregator = (input) => {
  const elMax = max(input);
  const elMin = min(input);
  if (elMax == null || elMin == null) {
    return undefined;
  }
  return {
    // TODO: make a range
    type: elMax.type,
    value: elMax.value,
  };
};
