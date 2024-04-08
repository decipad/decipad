import { fromGeneratorPromise } from '@decipad/generator-utils';
import type { GenericResultGenerator } from '../Result';

export const fromGeneratorFunctionPromiseToGeneratorFunction = <T>(
  p: Promise<GenericResultGenerator<T>>
): GenericResultGenerator<T> => {
  return (start, end) => {
    return fromGeneratorPromise(p.then((gen) => gen(start, end)));
  };
};
