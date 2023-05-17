import type { AST } from '..';
import type { CacheContents } from '../computer/ComputationRealm';

export const clearCachedResult = (block: AST.Block): void => {
  block.runtimeValue = undefined;
};

export const setCachedResult = (
  block: AST.Block,
  result: CacheContents
): void => {
  (block.runtimeValue as CacheContents | undefined) = result;
};

export const getCachedResult = (
  block: AST.Block | undefined
): CacheContents | undefined => {
  if (block == null) {
    return undefined;
  }
  return block.runtimeValue as unknown as CacheContents;
};
