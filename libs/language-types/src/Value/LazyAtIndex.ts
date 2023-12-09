import type { ColumnLikeValue } from './ColumnLike';
import type { MinimalTensor } from './MinimalTensor';
import { implementColumnLike } from '../utils/implementColumnLike';

/**
 * Used to lazily lookup into a hypercube
 *
 * hc // -> [
 *   [1, 2],
 *   [69, 420]
 * ]
 *
 * new LazyAtIndex(hc, 1) // -> [69, 420]
 */
const LazyAtIndex = implementColumnLike(
  class LazyAtIndex implements MinimalTensor {
    index: number;
    innerHC: ColumnLikeValue;

    constructor(innerHC: ColumnLikeValue, index: number) {
      this.innerHC = innerHC;
      this.index = index;
    }

    async dimensions() {
      return (await this.innerHC.dimensions()).slice(1);
    }

    setDimensions() {
      throw new Error('not implemented');
    }

    async lowLevelGet(...indices: number[]) {
      return this.innerHC.lowLevelGet(this.index, ...indices);
    }
  }
);

export const createLazyAtIndex = async (
  innerHC: ColumnLikeValue,
  index: number
): Promise<ColumnLikeValue> => {
  const { dimensionLength } = (await innerHC.dimensions())[0];
  if (index < 0 || index >= dimensionLength) {
    throw new Error(`panic: index ${index} out of bounds`);
  }
  return new LazyAtIndex(innerHC, index);
};
