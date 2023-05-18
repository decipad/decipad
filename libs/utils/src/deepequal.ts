// eslint-disable-next-line no-restricted-imports
import { dequal as deepequal } from 'dequal';

export const dequal = (foo: unknown, bar: unknown): boolean => {
  try {
    return deepequal(foo, bar);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Dequal errored', foo, bar);
    throw err;
  }
};
