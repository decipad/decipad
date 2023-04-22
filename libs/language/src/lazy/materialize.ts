import { empty, from } from '@decipad/generator-utils';
import type { Dimension, MinimalTensor } from './types';
import { OneResult } from '../result';

/**
 * Come up with all possible .lowLevelGet arg combinations and call
 * it while building a nested array
 * */
export async function materialize(hc: MinimalTensor): Promise<OneResult> {
  const dimensions = await hc.dimensions();
  if (dimensions.some((dim) => dim.dimensionLength === 0)) {
    return () => empty();
  }

  /** args for lowLevelGet(). We'll be mutating this as we go */
  const currentCoordinates = dimensions.map(() => 0);

  return (async function recurse(
    dims: Dimension[],
    currentDepth: number
  ): Promise<OneResult> {
    if (dims.length > 0) {
      const [firstDim, ...restDims] = dims;
      return () =>
        from(
          Promise.all(
            Array.from({ length: firstDim.dimensionLength }, (_, i) => {
              currentCoordinates[currentDepth] = i;
              return recurse(restDims, currentDepth + 1);
            })
          )
        );
    } else {
      return (await hc.lowLevelGet(...currentCoordinates)).getData();
    }
  })(dimensions, 0);
}
