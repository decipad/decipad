import Fraction from '@decipad/fraction';
import { Type } from '../../type';
import { BuiltinSpec } from '../interfaces';

const simpleUnaryOpFunctor = ([n]: Type[]) => n.isScalar('number');

export const trignometricOperators: Record<string, BuiltinSpec> = {
  sin: {
    argCount: 1,
    noAutoconvert: true,
    fn: ([n]) => Math.sin(new Fraction(n).valueOf()),
    functor: simpleUnaryOpFunctor,
  },
  cos: {
    argCount: 1,
    noAutoconvert: true,
    fn: ([n]) => Math.cos(new Fraction(n).valueOf()),
    functor: simpleUnaryOpFunctor,
  },
  tan: {
    argCount: 1,
    noAutoconvert: true,
    fn: ([n]) => Math.tan(new Fraction(n).valueOf()),
    functor: simpleUnaryOpFunctor,
  },
  atan: {
    argCount: 1,
    noAutoconvert: true,
    fn: ([n]) => Math.atan(new Fraction(n).valueOf()),
    functor: simpleUnaryOpFunctor,
  },
};
