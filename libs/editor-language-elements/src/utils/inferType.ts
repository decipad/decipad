import { identity } from 'ramda';
import { CoercibleType } from '../types';
import { inferBoolean } from './inferBoolean';
import { inferDate } from './inferDate';
import { inferExpression } from './inferExpression';

const inferText = (): CoercibleType => ({
  type: {
    kind: 'string',
  },
  coerce: identity,
});

export const inferType = (_text: string): CoercibleType => {
  const text = _text.trim();
  return (
    inferBoolean(text) ??
    inferDate(text) ??
    inferExpression(text) ??
    inferText()
  );
};
