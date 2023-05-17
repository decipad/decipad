import { AST } from '..';
import { CacheContents } from '../computer/ComputationRealm';

export const clearCachedResult = (block: AST.Block): void => {
  console.log('cache clear');
  block.runtimeValue = undefined;
  console.log('cache clear after', block);
};

export const setCachedResult = (
  block: AST.Block,
  result: CacheContents
): void => {
  console.log('cache set', result);
  (block.runtimeValue as CacheContents | undefined) = result;
};

export const getCachedResult = (
  block: AST.Block | undefined
): CacheContents | undefined => {
  console.log('cache get', block);
  if (block == null) {
    return undefined;
  }
  return block.runtimeValue as unknown as CacheContents;
};
