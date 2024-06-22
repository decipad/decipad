import type { ImportResult } from '@decipad/import';
import {
  encodeResult,
  recursiveEncoders,
} from '@decipad/remote-computer-codec';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { createResizableArrayBuffer } from '@decipad/language-utils';
import { SerializedImportResult } from './types';

export const encodeImportResult = async (
  result: ImportResult
): Promise<SerializedImportResult> => {
  if (result.result == null) {
    return result as SerializedImportResult;
  }
  const buffer = createResizableArrayBuffer(1024);
  const dataView = new Value.GrowableDataView(buffer);
  const offset = await encodeResult(
    dataView,
    0,
    result.result,
    recursiveEncoders
  );
  return {
    ...result,
    result: dataView.seal(offset),
  };
};
