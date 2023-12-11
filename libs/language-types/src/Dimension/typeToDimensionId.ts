import type { Type } from '../Type';
import { linearizeType } from './linearizeType';
import type { DimensionId } from './types';

export const typeToDimensionIds = (ctx: Context, type: Type): DimensionId[] => {
  const linear = linearizeType(type).slice(0, -1);
  return linear.map((t, i) => getDimensionId(ctx, t, i));
};
