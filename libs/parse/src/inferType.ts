import type { Computer, SerializedType } from '@decipad/computer';
import { CoercibleType } from './types';
import { inferBoolean } from './inferBoolean';
import { inferDate } from './inferDate';
import { inferExpression } from './inferExpression';
import { inferText } from './inferText';
import { inferNumber } from './inferNumber';
import { inferDayDate } from './inferDayDate';

const inferParseError = (
  text: string,
  kind?: SerializedType['kind']
): CoercibleType => ({
  type: {
    kind: 'type-error',
    errorCause: {
      errType: 'free-form',
      message: kind
        ? `Cannot parse ${kind} out of "${text}"`
        : `Cannot parse "${text}"`,
    },
  },
  coerced: text,
});

export const inferType = async (
  computer: Computer,
  _text: string,
  type?: SerializedType
): Promise<CoercibleType> => {
  const text = _text.trim();

  switch (type?.kind) {
    case 'boolean':
      return inferBoolean(text) ?? inferParseError(text, type.kind);
    case 'date':
      return inferDate(text) ?? inferParseError(text, type.kind);
    case 'number':
      return (
        (await inferNumber(computer, text)) ?? inferParseError(text, type.kind)
      );
    case 'string':
      return inferText(text) ?? inferParseError(text, type.kind);
    default:
      return (
        inferDayDate(text) ??
        inferBoolean(text) ??
        (await inferNumber(computer, text)) ??
        inferDate(text) ??
        (await inferExpression(computer, text)) ??
        inferParseError(text)
      );
  }
};
