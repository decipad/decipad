import { DimensionId } from '../lazy';
import { Type } from '../type';
import { Context } from '../infer';
import { getDimensionId } from './multidimensional-utils';

export type IndexNames = (string | null)[];

export const arrayOfOnes = (length: number) => Array.from({ length }, () => 1);

export const getCardinality = (type: Type): number => {
  if (type.cellType != null) {
    return 1 + getCardinality(type.cellType);
  } else {
    return 1;
  }
};

export const findInvalidCardinality = (
  args: Type[],
  expectedCardinalities: number[]
) => args.find((arg, i) => getCardinality(arg) < expectedCardinalities[i]);

export const typeToDimensionIds = (ctx: Context, type: Type): DimensionId[] => {
  const linear = linearizeType(type).slice(0, -1);
  return linear.map((t, i) => getDimensionId(ctx, t, i));
};
