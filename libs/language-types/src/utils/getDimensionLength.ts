import type { Dimension } from '../Dimension/Dimension';

export const getDimensionLength = async (
  d: Dimension['dimensionLength']
): Promise<number> => {
  if (typeof d === 'number') {
    return d;
  }
  return d();
};
