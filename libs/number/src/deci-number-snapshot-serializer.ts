import { once } from '@decipad/utils';
import { DeciNumber } from './DeciNumber';

export const setupDeciNumberSnapshotSerializer = once(() => {
  expect.addSnapshotSerializer({
    test: (v: unknown) => v instanceof DeciNumber,
    print: (f: unknown) => `DeciNumber(${f?.toString()})`,
  });
});
