import { identity } from 'ramda';
import { CoercibleType } from '../types';
import { inferBoolean } from './inferBoolean';
import { inferDate } from './inferDate';
import { inferExpression } from './inferExpression';
import { inferText } from './inferText';
import { inferNumber } from './inferNumber';

const inferImpossible = (text: string): CoercibleType => ({
  type: {
    kind: 'type-error',
    errorCause: {
      errType: 'free-form',
      message: `Cannot infer type of expression "${text}"`,
    },
  },
  coerce: identity,
});

export const inferType = (_text: string): CoercibleType => {
  const text = _text.trim();
  return (
    inferBoolean(text) ??
    inferNumber(text) ??
    inferDate(text) ??
    inferExpression(text) ??
    inferText(text) ??
    inferImpossible(text)
  );
};
