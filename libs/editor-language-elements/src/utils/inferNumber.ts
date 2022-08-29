import Fraction from '@decipad/fraction';
import { identity } from 'ramda';
import { CoercibleType } from '../types';

export const inferNumber = (text: string): CoercibleType | undefined => {
  try {
    const f = new Fraction(text);
    if (isNaN(f.valueOf())) {
      return undefined;
    }
    if (text.indexOf('"') < 0) {
      return {
        type: {
          kind: 'number',
          unit: null,
        },
        coerce: identity,
      };
    }
  } catch (err) {
    console.error(err);
  }

  return undefined;
};
