import { enumerate } from '../utils';
import type { Type } from '../type';
import { ContextUtils } from '../ContextUtils';

export function groupTypesByDimension(
  ctx: ContextUtils,
  ...args: Type[][]
): Type[][] {
  const allDimensions = new Map<string | number, Type[]>();
  for (const arg of args) {
    for (const [index, type] of enumerate(arg)) {
      const dimensionId = getDimensionId(ctx, type, index);
      const array = allDimensions.get(dimensionId) ?? [];

      array.push(type);

      allDimensions.set(dimensionId, array);
    }
  }
  return [...allDimensions.values()];
}
