import Fraction from '@decipad/fraction';
import { Type, build as t } from '../../type';
import { F } from '../../utils';
import { BuiltinSpec } from '../interfaces';

const radian = t.number([
  {
    unit: 'radian',
    exp: F(1),
    multiplier: F(1),
    known: true,
  },
]);

const angleOpFunctor = ([n]: Type[]) =>
  n
    .isScalar('number')
    .noUnitsOrSameUnitsAs(radian)
    .mapType(() => t.number());

export const trignometricOperators: Record<string, BuiltinSpec> = {
  sin: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.sin(new Fraction(n).valueOf()),
    functor: angleOpFunctor,
  },
  cos: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.cos(new Fraction(n).valueOf()),
    functor: angleOpFunctor,
  },
  tan: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.tan(new Fraction(n).valueOf()),
    functor: angleOpFunctor,
  },
  atan: {
    argCount: 1,
    autoConvertArgs: true,
    fn: ([n]) => Math.atan(new Fraction(n).valueOf()),
    functor: angleOpFunctor,
  },
};
