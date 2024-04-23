import { ONE } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { Type, Value } from '@decipad/language-types';
import { overloadBuiltin } from '../overloadBuiltin';
import { dateOverloads } from '../dateOverloads';
import { coherceToFraction } from '../utils/coherceToFraction';
import { secondArgIsPercentage } from '../utils/secondArgIsPercentage';
import { binopFunctor } from '../utils/binopFunctor';

export const add = overloadBuiltin(
  '+',
  2,
  [
    {
      argCount: 2,
      argCardinalities: [1, 1],
      noAutoconvert: true,
      fnValues: async ([n1, n2], types) => {
        if (secondArgIsPercentage(types)) {
          return Value.Scalar.fromValue(
            coherceToFraction(await n1.getData()).mul(
              coherceToFraction(await n2.getData()).add(ONE)
            )
          );
        }

        return Value.Scalar.fromValue(
          coherceToFraction(await n1.getData()).add(
            coherceToFraction(await n2.getData())
          )
        );
      },
      functor: binopFunctor,
    },
    {
      argCount: 2,
      argCardinalities: [1, 1],
      noAutoconvert: true,
      fnValues: async ([n1, n2]) =>
        Value.Scalar.fromValue(
          String(await n1.getData()) + String(await n2.getData())
        ),
      functor: async ([a, b]) =>
        Type.combine(a.isScalar('string'), b.isScalar('string')),
    },
    ...dateOverloads['+'],
  ],
  'infix'
);
