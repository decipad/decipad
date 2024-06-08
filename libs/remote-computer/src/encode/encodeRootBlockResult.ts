import type { RemoteValueStore } from '@decipad/remote-computer-worker/client';
import { encodeBlockResult } from './encodeBlockResult';
import type { BlockResult } from '@decipad/computer-interfaces';
import type {
  SerializedBlockResult,
  SerializedRootBlockResult,
} from '../types/serializedTypes';

export const encodeRootBlockResult = async (
  value: BlockResult | undefined,
  store: RemoteValueStore,
  subscriptionId: string
): Promise<SerializedRootBlockResult> => {
  let serializedBlockResult: SerializedBlockResult | undefined;
  if (value != null) {
    serializedBlockResult = await encodeBlockResult(value, store);
  }
  return {
    subscriptionId,
    blockResult: serializedBlockResult,
  };
};
