// eslint-disable-next-line no-restricted-imports
import type {
  BlockResult,
  IdentifiedError,
} from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports
import type { SerializedBlockResult } from '../types/serializedTypes';
import { encodeBracketError } from './encodeBracketError';
import { encodeMooToken } from './encodeMooToken';
import { encodeResult } from './encodeResult';

export const encodeFullBlockResult = async (
  result: BlockResult | undefined
): Promise<SerializedBlockResult | undefined> => {
  if (!result) {
    return result;
  }
  if (result.type === 'computer-result') {
    return {
      ...result,
      result: await encodeResult(result.result),
    };
  }
  if (
    result.type === 'identified-error' &&
    result.errorKind === 'parse-error'
  ) {
    return {
      ...result,
      error: {
        ...result.error,
        token: result.error?.token
          ? encodeMooToken(result.error.token)
          : undefined,
        bracketError: result.error.bracketError
          ? encodeBracketError(result.error.bracketError)
          : undefined,
      },
    } as IdentifiedError;
  }
  return result;
};
