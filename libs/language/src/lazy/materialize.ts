import { concat, empty } from '@decipad/generator-utils';
import { ResultColumn } from '../interpreter/interpreter-types';
import type { Dimension, MinimalTensor } from './types';
import { valueToResultGenerator } from '../utils/valueToResultGenerator';

/**
 * Come up with all possible .lowLevelGet arg combinations and call
 * it while building a nested array
 * */
export async function materialize(hc: MinimalTensor): Promise<ResultColumn> {
  const dimensions = await hc.dimensions();
  if (dimensions.some((dim) => dim.dimensionLength === 0)) {
    return () => empty();
  }

  /** args for lowLevelGet(). We'll be mutating this as we go */
  const currentCoordinates = dimensions.map(() => 0);

  return (function recurse(
    dims: Dimension[],
    currentDepth: number
  ): ResultColumn {
    if (dims.length > 0) {
      const [firstDim, ...restDims] = dims;
      return (start?: number, end?: number) =>
        concat(
          Array.from({ length: firstDim.dimensionLength }, (_, i) => {
            currentCoordinates[currentDepth] = i;
            return recurse(restDims, currentDepth + 1)(start, end);
          })
        );
    } else {
      return () =>
        valueToResultGenerator(hc.lowLevelGet(...currentCoordinates));
    }
  })(dimensions, 0);
}
