import { CoercibleType } from '../types';

const coerceToString = (text: string): string => {
  return JSON.stringify(text);
};

export const inferText = (text: string): CoercibleType | undefined => {
  if (text.indexOf('"') < 0) {
    return {
      type: {
        kind: 'string',
      },
      coerce: coerceToString,
    };
  }
  return undefined;
};
