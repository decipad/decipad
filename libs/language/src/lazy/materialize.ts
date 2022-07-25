import { OneResult } from '../interpreter/interpreter-types';
import type { Dimension, MinimalHypercube } from './types';

/**
 * Come up with all possible .lowLevelGet arg combinations and call
 * it while building a nested array
 * */
export async function materialize(hc: MinimalHypercube): Promise<OneResult> {
  if (hc.dimensions.some((dim) => dim.dimensionLength === 0)) {
    return [];
  }

  /** args for lowLevelGet(). We'll be mutating this as we go */
  const currentCoordinates = hc.dimensions.map(() => 0);

  return (async function recurse(
    dims: Dimension[],
    currentDepth: number
  ): Promise<OneResult> {
    if (dims.length > 0) {
      const [firstDim, ...restDims] = dims;
      return Promise.all(
        Array.from({ length: firstDim.dimensionLength }, async (_, i) => {
          currentCoordinates[currentDepth] = i;
          return recurse(restDims, currentDepth + 1);
        })
      );
    } else {
      return (await hc.lowLevelGet(...currentCoordinates)).getData();
    }
  })(hc.dimensions, 0);
}
