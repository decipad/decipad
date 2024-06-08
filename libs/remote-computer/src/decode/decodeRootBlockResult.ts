import type { ClientWorkerContext } from '@decipad/remote-computer-worker/client';
import { decodeBlockResult } from './decodeBlockResut';
import type { SerializedRootBlockResult } from '../types/serializedTypes';

export const decodeRootBlockResult = async (
  ctx: ClientWorkerContext,
  value: SerializedRootBlockResult
) => {
  if (!value.blockResult) return;
  return decodeBlockResult(ctx, value.blockResult);
};
