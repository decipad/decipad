import type { ClientWorkerContext } from '@decipad/remote-computer-worker/client';
import { decodeBlockResult } from './decodeBlockResut';
import type { SerializedBlockResult } from '../types/serializedTypes';

export const decodeRootBlockResult = async (
  ctx: ClientWorkerContext,
  value: SerializedBlockResult
) => {
  return decodeBlockResult(ctx, value);
};
