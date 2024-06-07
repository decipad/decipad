// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import type { BlockResult } from '@decipad/computer-interfaces';
import { encodeType } from '@decipad/remote-computer-codec';
import type { RemoteValueStore } from '@decipad/remote-computer-worker/client';
import { createValueEncoder } from '@decipad/remote-computer-worker/worker';
import type { SerializedBlockResult } from '../types/serializedTypes';

export const encodeBlockResult = async (
  result: BlockResult,
  store: RemoteValueStore
): Promise<NonNullable<SerializedBlockResult['blockResult']>> => {
  if (result.type === 'computer-result') {
    const encodeResult = createValueEncoder(store);

    const typeBuffer = new Value.GrowableDataView(new ArrayBuffer(1024));
    const typeSize = encodeType(typeBuffer, 0, result.result.type);
    return {
      ...result,
      result: {
        type: typeBuffer.seal(typeSize),
        value: await encodeResult(result.result),
      },
    };
  }
  return result;
};
