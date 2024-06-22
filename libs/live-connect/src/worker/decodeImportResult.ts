import type { ImportResult } from '@decipad/import';
import { decodeResult, decoders } from '@decipad/remote-computer-codec';
// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import { SerializedImportResult } from './types';

export const decodeImportResult = async (
  importResult: SerializedImportResult
): Promise<ImportResult> => {
  if (importResult.result == null) {
    return importResult as ImportResult;
  }
  const buffer = importResult.result;
  const [result] = await decodeResult(new DataView(buffer), 0, decoders);
  return {
    ...importResult,
    result,
  };
};
