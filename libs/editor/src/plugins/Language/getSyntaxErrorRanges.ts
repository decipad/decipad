import {
  IdentifiedResult,
  isBracketError,
  isSyntaxError,
} from '@decipad/language';
import { Path, Range } from 'slate';

type SyntaxErrorAnnotation = {
  syntaxError: boolean;
  kind?: 'mismatched-brackets' | 'never-closed' | 'never-opened';
};

export function getSyntaxErrorRanges(
  path: Path,
  lineResult: IdentifiedResult | undefined
): (Range & SyntaxErrorAnnotation)[] {
  if (lineResult == null || !lineResult.isSyntaxError) {
    return [];
  }

  if (isSyntaxError(lineResult.error) && lineResult.error.token != null) {
    const { token } = lineResult.error;
    return [
      {
        anchor: { path, offset: token.offset },
        focus: {
          path,
          offset: token.offset + 1,
        },
        syntaxError: true,
      },
    ];
  }

  if (
    isBracketError(lineResult.error?.bracketError) &&
    lineResult.error?.bracketError != null
  ) {
    const { bracketError } = lineResult.error;
    return [
      (bracketError.type === 'mismatched-brackets' ||
        bracketError.type === 'never-closed') &&
        bracketError.open,
      (bracketError.type === 'mismatched-brackets' ||
        bracketError.type === 'never-opened') &&
        bracketError.close,
    ]
      .filter((tok): tok is moo.Token => !!tok)
      .map((token) => ({
        anchor: { path, offset: token.offset },
        focus: {
          path,
          offset: token.offset + 1,
        },
        syntaxError: true,
        kind: lineResult.error?.bracketError?.type,
      }));
  }

  return [];
}
