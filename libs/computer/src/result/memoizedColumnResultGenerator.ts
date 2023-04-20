import type { Interpreter, Result } from '@decipad/language';
import { getDefined } from '@decipad/utils';

const keyOf = (start: number, end: number) =>
  `${start.toString()}-${end.toString()}`;

export const memoizedColumnResultGenerator = (
  gen: Interpreter.ResultGenerator
): Interpreter.ResultColumn => {
  const memo = new Map<string, Array<Result.OneResult>>();
  const generate = async function* generate(start = 0, end = Infinity) {
    const key = keyOf(start, end);
    if (memo.has(key)) {
      for await (const v of getDefined(memo.get(key))) {
        yield v;
      }
      return;
    }

    // need to generate result
    const result = gen(start, end);

    const acc = [];
    for await (const v of result) {
      acc.push(v);
      yield v;
    }

    memo.set(key, acc);
  };
  return (start?: number, end?: number) => generate(start, end);
};
