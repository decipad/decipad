import type { BuiltinSpec } from '../../types';
import { trendFunctor } from './trendFunctor';
import { trendValue } from './trendValue';

export const trend: BuiltinSpec = {
  argCount: 1,
  functorNoAutomap: trendFunctor,
  fnValuesNoAutomap: trendValue,
  explanation: 'analyze trends in a column.',
  syntax: 'trend(Thing)',
  formulaGroup: 'Numbers',
};
