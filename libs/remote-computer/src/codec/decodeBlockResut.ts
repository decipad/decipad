// eslint-disable-next-line no-restricted-imports

import type { SerializedBlockResult } from '../types';
import type { BlockResult } from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { decodeResult, decoders } from '@decipad/remote-computer-codec';

export const decodeBlockResult = async (
  result: SerializedBlockResult
): Promise<BlockResult> => {
  if (result.type === 'computer-result') {
    const buffer = new Value.GrowableDataView(new ArrayBuffer(1024));
    const [resultValue] = await decodeResult(buffer, 0, decoders);

    return {
      ...result,
      result: resultValue,
    };
  }
  return result;
};
