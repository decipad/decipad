import { describe, expect } from 'vitest';
import { computeBackendSingleton, serializeResultForRust } from './index';
import DeciNumber from '@decipad/number';

describe('wasm tests', async () => {
  const column = await serializeResultForRust({
    type: {
      kind: 'column',
      indexedBy: 'number',
      cellType: { kind: 'number' },
    },
    value: async function* () {
      for (let i = 1; i <= 10000; i++) {
        yield new DeciNumber({ n: BigInt(i), d: 1n, s: 1n });
      }
    },
  });
  const x =
    computeBackendSingleton.computeBackend.sum_result_fraction_column(column);
  expect(x).toEqual(50005000); // Sum of numbers from 1 to 10000
});
