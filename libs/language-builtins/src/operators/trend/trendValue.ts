// eslint-disable-next-line no-restricted-imports
import { getResultGenerator, Value } from '@decipad/language-types';
import { type FullBuiltinSpec } from '../../types';
import { reduce } from '@decipad/generator-utils';
import { Result } from '@decipad/language-interfaces';

const firstAndLast = async (
  generator: Result.ResultGenerator
): Promise<[Result.OneResult | undefined, Result.OneResult | undefined]> => {
  const { first, last } = await reduce(
    generator(),
    (acc, v) => {
      if (acc.first == null) {
        acc.first = v;
      }
      acc.last = v;
      return acc;
    },
    {} as { first?: Result.OneResult; last?: Result.OneResult }
  );
  return [first, last];
};

export const trendValue: NonNullable<
  FullBuiltinSpec['fnValuesNoAutomap']
> = async ([thing], [resultType]) => {
  const { trendOf } = resultType;
  if (Value.isColumnLike(thing)) {
    const [first, last] = await firstAndLast(
      getResultGenerator(await thing.getData())
    );
    if (trendOf == null && (await resultType.isTable()).errorCause == null) {
      // compare multiple tables
      return compareTables(first, last);
    } else if (trendOf?.type === 'number') {
      // calculate trend of numeric column
      return compareNumbers(first, last);
    }
  }
  throw new Error('trendValue: not implemented');
};
