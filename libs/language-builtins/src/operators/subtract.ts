import { ONE } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { coherceToFraction } from '../utils/coherceToFraction';
import { binopFunctor } from '../utils/binopFunctor';
import { overloadBuiltin } from '../overloadBuiltin';
import { secondArgIsPercentage } from '../utils/secondArgIsPercentage';
import { dateOverloads } from '../dateOverloads';
import type { FullBuiltinSpec } from '../interfaces';

export const subtract: FullBuiltinSpec = {
  ...overloadBuiltin(
    '-',
    2,
    [
      {
        argCount: 2,
        argCardinalities: [[1, 1]],
        fnValues: async ([a, b], types) => {
          if (secondArgIsPercentage(types)) {
            return Value.Scalar.fromValue(
              coherceToFraction(await a.getData()).mul(
                ONE.sub(coherceToFraction(await b.getData()))
              )
            );
          }

          return Value.Scalar.fromValue(
            coherceToFraction(await a.getData()).sub(
              coherceToFraction(await b.getData())
            )
          );
        },
        functor: binopFunctor,
      },
      ...dateOverloads['-'],
    ],
    'infix'
  ),
  argCardinalities: [[1, 1]],
};
