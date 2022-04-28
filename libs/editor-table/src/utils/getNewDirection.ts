import { ColumnDndDirection } from '../types';

/**
 * Get new direction if updated
 */
export const getNewDirection = (
  previousDir: ColumnDndDirection,
  dir?: ColumnDndDirection
): ColumnDndDirection => {
  if (!dir && previousDir) {
    return undefined;
  }

  if (dir === 'left' && previousDir !== 'left') {
    return 'left';
  }

  if (dir === 'right' && previousDir !== 'right') {
    return 'right';
  }
  return undefined;
};
