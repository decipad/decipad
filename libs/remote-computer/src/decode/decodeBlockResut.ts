// eslint-disable-next-line no-restricted-imports

import type { SerializedBlockResult } from '../types';
import type { BlockResult } from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports
import { decodeResult, decoders } from '@decipad/remote-computer-codec';

export const decodeBlockResult = async (
  result: SerializedBlockResult
): Promise<BlockResult> => {
  if (result.type === 'computer-result') {
    const buffer = result.result;
    const [resultValue] = await decodeResult(new DataView(buffer), 0, decoders);

    return {
      ...result,
      result: resultValue,
    };
  }
  return result;
};
