import { AST } from '..';
import { CacheContents } from '../computer/ComputationRealm';

export const getCachedResult = (
  block: AST.Block | undefined
): CacheContents | undefined => {
  if (block == null) {
    return undefined;
  }
  return block.runtimeValue as CacheContents;
};
