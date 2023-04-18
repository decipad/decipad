import { concat, empty } from '@decipad/generator-utils';
import { ResultGenerator } from '../interpreter/interpreter-types';
import type { Dimension, MinimalTensor } from './types';
import { valueToResultGenerator } from '../utils/valueToResultGenerator';

/**
 * Come up with all possible .lowLevelGet arg combinations and call
 * it while building a nested array
 * */
export function materialize(hc: MinimalTensor): ResultGenerator {
  if (hc.dimensions.some((dim) => dim.dimensionLength === 0)) {
    return empty();
  }

  /** args for lowLevelGet(). We'll be mutating this as we go */
  const currentCoordinates = hc.dimensions.map(() => 0);

  return (function recurse(
    dims: Dimension[],
    currentDepth: number
  ): ResultGenerator {
    if (dims.length > 0) {
      const [firstDim, ...restDims] = dims;
      return concat(
        Array.from({ length: firstDim.dimensionLength }, (_, i) => {
          currentCoordinates[currentDepth] = i;
          return recurse(restDims, currentDepth + 1);
        })
      );
    } else {
      return valueToResultGenerator(hc.lowLevelGet(...currentCoordinates));
    }
  })(hc.dimensions, 0);
}
