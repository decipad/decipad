import type { SerializedBlockResult, SubjectEncoder } from '../types';
import { encodeBlockResult } from './encodeBlockResult';

export const encodeRootBlockResult: SubjectEncoder<
  'getBlockIdResult$' | 'getVarResult$'
> = async (value, store, subscriptionId) => {
  let serializedBlockResult: SerializedBlockResult | undefined;
  if (value != null) {
    serializedBlockResult = await encodeBlockResult(value, store);
  }
  return {
    subscriptionId,
    blockResult: serializedBlockResult,
  };
};
