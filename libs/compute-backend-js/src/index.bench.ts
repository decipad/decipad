import { bench } from 'vitest';
import { computeBackendSingleton, serializeResultForRust } from './index';
import { DeciNumber } from '@decipad/number';

// cd into libs/compute-backend-js and run `npx vitest bench`
bench('should sum first 10,000 ints', async () => {
  const column = await serializeResultForRust(
    {
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: { kind: 'number' },
      },
      async *value() {
        for (let i = 1; i <= 10000; i++) {
          yield new DeciNumber({ n: BigInt(i), d: 1n, s: 1n });
        }
      },
    },
    0
  );
  computeBackendSingleton.computeBackend.sum_result_fraction_column(column);
});
