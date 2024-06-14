import type { ErrSpec, Type } from '@decipad/language-interfaces';

export const decodeErrorSpec =
  (decodeType: (type: Type) => Type) =>
  (errSpec: ErrSpec): ErrSpec => {
    switch (errSpec.errType) {
      case 'expected-but-got': {
        let [arg1, arg2] = errSpec.expectedButGot;
        if (typeof arg1 !== 'string') {
          arg1 = decodeType(arg1);
        }
        if (typeof arg2 !== 'string') {
          arg2 = decodeType(arg2);
        }
        return {
          ...errSpec,
          expectedButGot: [arg1, arg2],
        };
      }
    }

    return errSpec;
  };
