// eslint-disable-next-line no-restricted-imports

import type { SerializedBlockResult } from '../types';
import type { BlockResult } from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import {
  encodeResult,
  recursiveEncoders,
} from '@decipad/remote-computer-codec';

export const encodeBlockResult = async (
  result: BlockResult
): Promise<SerializedBlockResult> => {
  if (result.type === 'computer-result') {
    const buffer = new Value.GrowableDataView(new ArrayBuffer(1024));
    const offset = await encodeResult(
      buffer,
      0,
      result.result,
      recursiveEncoders
    );

    return {
      ...result,
      result: buffer.seal(offset),
    };
  }
  return result;
};
