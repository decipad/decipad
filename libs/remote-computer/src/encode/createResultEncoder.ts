/* eslint-disable no-underscore-dangle */
import type { Result } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { encodeType } from '@decipad/remote-computer-codec';
import type { RemoteValueStore } from '@decipad/remote-computer-worker/client';
import { createValueEncoder } from '@decipad/remote-computer-worker/worker';
import type { SerializedResult } from '../types/serializedTypes';
import { WithEncoded } from '../types/WithEncoded';
import { encodeResultMeta } from './encodeResultMeta';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const createResultEncoder = (store: RemoteValueStore) => {
  const encodeValue = createValueEncoder(store);
  return async (
    result: WithEncoded<Result.Result, SerializedResult>
  ): Promise<SerializedResult> => {
    if (result.__encoded) {
      return result.__encoded;
    }
    const typeBuffer = new SuperArrayBuffer();
    const typeLength = encodeType(typeBuffer, 0, result.type);
    return {
      type: typeBuffer.seal(typeLength).constituents(),
      value: await encodeValue(undefined, result),
      meta: (await encodeResultMeta(result.meta))?.constituents(),
    };
  };
};
