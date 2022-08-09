import type { InBlockResult } from '../types';

export const getPillName = (blockId: string): string => {
  // simplify the block ID to a valid identifier
  return `pill_${blockId.replace(/[^a-zA-Z0-9]/g, '_')}`;
};

export const getPillSymbol = (blockId: string): string => {
  return `var:${getPillName(blockId)}`;
};

export function shouldExposeAsPill(result: InBlockResult) {
  return result.type.kind !== 'nothing' && result.type.kind !== 'function';
}
