// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import type { SerializedBlockResult } from '../types';
import type { BlockResult } from '@decipad/computer-interfaces';
import { encodeType } from '@decipad/remote-computer-codec';
// eslint-disable-next-line no-restricted-imports

import type { RemoteValueStore } from '@decipad/remote-computer-worker/client';
import { createResultEncoder } from 'libs/remote-computer-worker/src/encode/createResultEncoder';

export const encodeBlockResult = async (
  result: BlockResult,
  store: RemoteValueStore
): Promise<SerializedBlockResult> => {
  if (result.type === 'computer-result') {
    const encodeResult = createResultEncoder(store);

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
