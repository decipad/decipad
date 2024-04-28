import { empty, from } from '@decipad/generator-utils';
import type { PromiseOrType } from '@decipad/utils';
import { materializeOneResult } from './materializeOneResult';
import type { Dimension } from '../Dimension';
import type { MinimalTensor } from '../Value/MinimalTensor';
import type { OneResult } from '../Result';
import { isLowLevelMinimalTensor } from './isLowLevelMinimalTensor';

const recurse = async (
  dims: Dimension[],
  currentDepth: number,
  _currentCoordinates: number[],
  hc: MinimalTensor
): Promise<OneResult> => {
  const currentCoordinates = [..._currentCoordinates];
  if (dims.length > 0) {
    const [firstDim, ...restDims] = dims;
    return (start = 0, end = Infinity) => {
      return from(
        Promise.all(
          Array.from(
            { length: Math.min(firstDim.dimensionLength, end) - start },
            async (_, i) => {
              currentCoordinates[currentDepth] = i + start;
              return recurse(
                restDims,
                currentDepth + 1,
                currentCoordinates,
                hc
              );
            }
          )
        )
      );
    };
  } else {
    return materializeOneResult(
      isLowLevelMinimalTensor(hc)
        ? hc.lowLowLevelGet(...currentCoordinates)
        : (await hc.lowLevelGet(...currentCoordinates)).getData()
    );
  }
};

export const EMPTY: OneResult = () => empty();

/**
 * Come up with all possible .lowLevelGet arg combinations and call
 * it while building a nested array
 * */
export const materialize = async (
  _hc: PromiseOrType<MinimalTensor>
): Promise<OneResult> => {
  const hc = await _hc;
  const dimensions = await hc.dimensions();
  if (dimensions.some((dim) => dim.dimensionLength === 0)) {
    return EMPTY;
  }

  /** args for lowLevelGet(). We'll be mutating this as we go */
  const currentCoordinates = dimensions.map(() => 0);
  return recurse(dimensions, 0, currentCoordinates, hc);
};
