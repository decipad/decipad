import type { SubjectDecoder } from '../types';
import { decodeBlockResult } from './decodeBlockResut';

export const decodeRootBlockResult: SubjectDecoder<
  'getBlockIdResult$' | 'getVarResult$'
> = async (ctx, value) => {
  if (value.blockResult == null) {
    return undefined;
  }
  return decodeBlockResult(ctx, value.blockResult);
};
