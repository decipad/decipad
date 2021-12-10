import Fraction from 'fraction.js';
import { BuiltinSpec } from '../interfaces';
import { Type, build as t } from '../../type';

const cmpFunctor = ([left, right]: Type[]): Type =>
  Type.combine(left.isScalar('number'), right.sameAs(left), t.boolean());

export const comparisonOperators: Record<string, BuiltinSpec> = {
  '<': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) < 0,
    functor: cmpFunctor,
  },
  '>': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) > 0,
    functor: cmpFunctor,
  },
  '<=': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) <= 0,
    functor: cmpFunctor,
  },
  '>=': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) >= 0,
    functor: cmpFunctor,
  },
  '==': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) === 0,
    functor: cmpFunctor,
  },
  '!=': {
    argCount: 2,
    fn: (a: Fraction, b: Fraction) => a.compare(b) !== 0,
    functor: cmpFunctor,
  },
};
