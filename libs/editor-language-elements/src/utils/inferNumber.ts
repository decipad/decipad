import Fraction from '@decipad/fraction';
import { identity } from 'ramda';
import { CoercibleType } from '../types';

export const inferNumber = (text: string): CoercibleType | undefined => {
  try {
    const f = new Fraction(text);
    if (isNaN(f.valueOf())) {
      return undefined;
    }
    return {
      type: {
        kind: 'number',
        unit: null,
      },
      coerce: identity,
    };
  } catch (err) {
    // do nothing
  }

  return undefined;
};
