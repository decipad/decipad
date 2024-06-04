// eslint-disable-next-line no-restricted-imports

import type { SerializedBlockResult } from '../types';
import type { BlockResult } from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports

import type { RemoteValueStore } from '@decipad/remote-computer-worker/client';
import { createResultEncoder } from 'libs/remote-computer-worker/src/encode/createResultEncoder';

export const encodeBlockResult = async (
  result: BlockResult,
  store: RemoteValueStore
): Promise<SerializedBlockResult> => {
  if (result.type === 'computer-result') {
    const encodeResult = createResultEncoder(store);

    return {
      ...result,
      result: await encodeResult(result.result),
    };
  }
  return result;
};
