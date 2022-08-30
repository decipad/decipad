import { CoercibleType } from '../types';

const coerceToString = (text: string): string => {
  return JSON.stringify(text);
};

export const inferText = (text: string): CoercibleType | undefined => {
  return {
    type: {
      kind: 'string',
    },
    coerce: coerceToString,
  };
};
