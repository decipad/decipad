import { getInstanceof, zip } from '@decipad/utils';
import { isColumnLike } from '../Value/ColumnLike';
import type { Dimension } from './Dimension';
import type { HypercubeArg } from './LazyOperation';
import type { DimensionId } from './types';
import stringify from 'json-stringify-safe';

export const uniqDimensions = async (
  args: HypercubeArg[]
): Promise<[DimensionId[], Dimension[]]> => {
  const retDimensions = new Map<DimensionId, Dimension>();

  for (const [arg, argDimIds] of args) {
    if (!isColumnLike(arg)) continue;

    try {
      // console.log('zipping dimensions', await arg.dimensions(), argDimIds);
      // eslint-disable-next-line no-await-in-loop
      for (const [argDim, dimId] of zip(await arg.dimensions(), argDimIds)) {
        if (!retDimensions.has(dimId)) {
          retDimensions.set(dimId, argDim);
        }
      }
    } catch (e) {
      try {
        getInstanceof(e, Error).message += `: at ${stringify({
          // eslint-disable-next-line no-await-in-loop
          argDimensions: await arg.dimensions(),
          argDimIds,
        })}`;
      } catch (e2) {
        // ignore
      }
      throw e;
    }
  }

  return [[...retDimensions.keys()], [...retDimensions.values()]];
};
