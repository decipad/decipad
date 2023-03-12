import { N } from '@decipad/number';
import { once } from 'ramda';
import { Type, build as t } from '../../type';
import { BuiltinSpec } from '../interfaces';

const radian = once(() =>
  t.number([
    {
      unit: 'radian',
      exp: N(1),
      multiplier: N(1),
      known: true,
    },
  ])
);

const angleOpFunctor = ([n]: Type[]) =>
  n
    .isScalar('number')
    .sameAs(radian())
    .mapType(() => t.number());

const arcFunctor = ([n]: Type[]) =>
  n.isScalar('number').mapType(() => radian());

export const trignometricOperators: Record<string, BuiltinSpec> = {
  sin: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.sin(N(n).valueOf()),
    functor: angleOpFunctor,
    explanation: 'test',
    formulaGroup: 'Trignometric',
  },
  asin: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.asin(N(n).valueOf()),
    functor: arcFunctor,
    explanation: 'test',
    formulaGroup: 'Trignometric',
  },
  cos: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.cos(N(n).valueOf()),
    functor: angleOpFunctor,
    explanation: 'test',
    formulaGroup: 'Trignometric',
  },
  acos: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.acos(N(n).valueOf()),
    functor: arcFunctor,
    explanation: 'test',
    formulaGroup: 'Trignometric',
  },
  tan: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.tan(N(n).valueOf()),
    functor: angleOpFunctor,
    explanation: 'test',
    formulaGroup: 'Trignometric',
  },
  atan: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.atan(N(n).valueOf()),
    functor: arcFunctor,
    explanation: 'test',
    formulaGroup: 'Trignometric',
  },
};
