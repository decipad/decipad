import type { ErrSpec } from '@decipad/language-interfaces';
import { Type } from '@decipad/language-interfaces';

export const encodeErrorSpec =
  (encodeType: (type: Type) => Type) =>
  (errSpec: ErrSpec): ErrSpec => {
    switch (errSpec.errType) {
      case 'expected-but-got': {
        let [arg1, arg2] = errSpec.expectedButGot;
        if (typeof arg1 !== 'string') {
          arg1 = encodeType(arg1);
        }
        if (typeof arg2 !== 'string') {
          arg2 = encodeType(arg2);
        }
        return {
          ...errSpec,
          expectedButGot: [arg1, arg2],
        };
      }
    }

    return errSpec;
  };
