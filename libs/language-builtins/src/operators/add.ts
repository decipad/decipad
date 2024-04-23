import { ONE } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { Type, Value, buildType } from '@decipad/language-types';
import { overloadBuiltin } from '../overloadBuiltin';
import { dateOverloads } from '../dateOverloads';
import { coherceToFraction } from '../utils/coherceToFraction';
import { secondArgIsPercentage } from '../utils/secondArgIsPercentage';
import { binopFunctor } from '../utils/binopFunctor';

const sumValues = async (
  [n1, n2]: Value.Value[],
  types: Type[]
): Promise<Value.Value> => {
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
};

export const add = overloadBuiltin(
  '+',
  2,
  [
    {
      argCount: 2,
      argCardinalities: [2, 1],
      noAutoconvert: true,
      functor: async ([a, b]) =>
        (
          await Type.combine(
            (await (await a.isColumn()).reduced()).isScalar('number'),
            b.isScalar('number')
          )
        ).mapType((t) => buildType.column(t)),
      fnValues: async ([a, b], [aType, bType]) => {
        const colA = Value.getColumnLike(a);
        const types = [await aType.reduced(), bType];
        return new Value.FMappedColumn(colA, async (value) =>
          sumValues([value, b], types)
        );
      },
    },
    {
      argCount: 2,
      argCardinalities: [1, 1],
      noAutoconvert: true,
      fnValues: sumValues,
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
