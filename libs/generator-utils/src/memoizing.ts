import { PromiseOrType } from '@decipad/utils';

export const memoizing = async function* memoizing<T>(
  gen: PromiseOrType<AsyncGenerator<T> | AsyncIterable<T>>,
  done: (all: Array<T>) => void
) {
  const acc = [];
  for await (const v of await gen) {
    acc.push(v);
    yield v;
  }
  done(acc);
};
