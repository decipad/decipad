// eslint-disable-next-line no-restricted-imports

import type {
  BlockResult,
  IdentifiedError,
} from '@decipad/computer-interfaces';
import type { SerializedBlockResult } from '../types/serializedTypes';
import type { Parser } from '@decipad/language-interfaces';
import { decodeMooToken } from './decodeMooToken';
import { decodeBracketError } from './decodeBracketError';
import { decodePlainResult } from './decodePlainResult';

export const decodeFullBlockResult = async (
  blockResult: SerializedBlockResult
): Promise<BlockResult | undefined> => {
  if (blockResult == null) {
    return blockResult;
  }
  if (blockResult?.type === 'computer-result') {
    const result = await decodePlainResult(blockResult.result);

    return {
      ...blockResult,
      result,
    };
  }
  if (
    blockResult?.type === 'identified-error' &&
    blockResult.errorKind === 'parse-error'
  ) {
    return {
      ...blockResult,
      errorKind: 'parse-error',
      error: {
        ...blockResult.error,
        token: blockResult.error?.token
          ? decodeMooToken(blockResult.error.token)
          : undefined,
        bracketError: blockResult.error?.bracketError
          ? decodeBracketError(blockResult.error.bracketError)
          : undefined,
      } as Parser.ParserError,
    } as IdentifiedError;
  }
  return blockResult as BlockResult;
};
