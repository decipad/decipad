import { describe, it, bench } from 'vitest';
import { operators } from './operators';
import { FullBuiltinSpec } from '../types';
import { Value } from '@decipad/language-types';
import { makeContext } from '../utils/testUtils';

describe('sum', () => {
  bench('10_000 numbers', async () => {
    await (operators.total as FullBuiltinSpec).fnValues?.(
      [Value.fromJS([2, 1.3, 2.75, 0, 3.1, 5])],
      [],
      makeContext(),
      []
    );
  });
});
