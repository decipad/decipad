import { Result } from '@decipad/computer';
import { ImportResult } from '../types';

export const errorResult = (message: string): ImportResult => {
  return {
    result: {
      type: {
        kind: 'type-error',
        errorCause: {
          errType: 'free-form',
          message,
        },
      },
      value: Result.UnknownValue.getData(),
    },
  };
};
