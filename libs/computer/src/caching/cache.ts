import { AST } from '..';
import { CacheContents } from '../computer/ComputationRealm';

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
