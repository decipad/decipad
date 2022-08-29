import { parseOneBlock } from '@decipad/computer';
import { identity } from 'ramda';
import { CoercibleType } from '../types';

export const inferNumber = (text: string): CoercibleType | undefined => {
  try {
    parseOneBlock(text);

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
