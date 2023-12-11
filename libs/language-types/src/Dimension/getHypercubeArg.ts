import type { HypercubeArg, HypercubeArgLoose } from './LazyOperation';
import { typeToDimensionIds } from './typeToDimensionId';

export const getHypercubeArg =
  (ctx: Context) =>
  ([value, dimsOrType]: HypercubeArgLoose): HypercubeArg => {
    const dims = Array.isArray(dimsOrType)
      ? dimsOrType
      : typeToDimensionIds(ctx, dimsOrType);
    return [value, dims];
  };
