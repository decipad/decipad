/* eslint-disable no-restricted-imports */
import { bench } from 'vitest';
import { computeBackendSingleton, serializeResultForRust } from './index';
import { DeciNumber } from '@decipad/number';
import { operators } from '@decipad/language-builtins';
import { U, makeContext } from '../../language-builtins/src/utils/testUtils';
import type { FullBuiltinSpec } from '../../language-builtins/src/types';
import { Value } from '@decipad/language-types';
import { Column } from 'libs/language-types/src/Value';

// cd into libs/compute-backend-js and run `npx vitest bench`
const column = await serializeResultForRust(
  {
    type: {
      kind: 'column',
      indexedBy: 'number',
      cellType: { kind: 'number' },
    },
    async *value() {
      for (let i = 1; i <= 10; i++) {
        yield new DeciNumber({ n: BigInt(i), d: 1n, s: 1n });
      }
    },
  },
  0
);

bench('wasm sum first million ints', async () => {
  const sum =
    computeBackendSingleton.computeBackend.sum_result_fraction_column(column);
  console.log('rust: ', sum);
});

const ary = Array.from(new Array(11).keys());
const x = Value.fromJS(ary);

bench('ts sum first million ints', async () => {
  const sum = await (operators.total as FullBuiltinSpec).fnValues?.(
    [x],
    [],
    makeContext(),
    []
  );
  console.log('ts: ', sum);
});
