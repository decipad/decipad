// eslint-disable-next-line no-restricted-imports

import type { SerializedBlockResult } from '../types';
import type { BlockResult } from '@decipad/computer-interfaces';
import { decodeType } from '@decipad/remote-computer-codec';
// eslint-disable-next-line no-restricted-imports
import type { ClientWorkerContext } from '@decipad/remote-computer-worker/client';
import { decodeRemoteValue } from '@decipad/remote-computer-worker/client';

export const decodeBlockResult = async (
  context: ClientWorkerContext,
  blockResult: SerializedBlockResult
): Promise<BlockResult> => {
  if (blockResult.type === 'computer-result') {
    const { type, value } = blockResult.result;
    const [decodedType] = decodeType(new DataView(type), 0);
    const [resultValue] = await decodeRemoteValue(
      context,
      new DataView(value),
      0,
      decodedType
    );

    return {
      ...blockResult,
      result: {
        type: decodedType,
        value: resultValue,
      },
    };
  }
  return blockResult;
};
