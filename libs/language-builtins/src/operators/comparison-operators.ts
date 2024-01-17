// eslint-disable-next-line no-restricted-imports
import {
  Type,
  InferError,
  buildType as t,
  compare,
} from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { BuiltinSpec } from '../interfaces';
import {
  greaterThanOrEqualConstraint,
  lesserThanOrEqualConstraint,
} from '../logic/constraints';

const cmpFunctor = async ([left, right]: Type[]) => {
  if (left.type === 'boolean') {
    return t.impossible(InferError.expectedButGot('number', left));
  }
  return Type.combine(right.sameAs(left), t.boolean());
};

export const comparisonOperators: Record<string, BuiltinSpec> = {
  '<': {
    argCount: 2,
    fn: ([a, b]) => compare(a, b) < 0,
    functor: cmpFunctor,
    operatorKind: 'infix',
    constraint: lesserThanOrEqualConstraint,
  },
  '>': {
    argCount: 2,
    fn: ([a, b]) => compare(a, b) > 0,
    functor: cmpFunctor,
    operatorKind: 'infix',
    constraint: greaterThanOrEqualConstraint,
  },
  '<=': {
    argCount: 2,
    fn: ([a, b]) => compare(a, b) <= 0,
    functor: cmpFunctor,
    operatorKind: 'infix',
    constraint: lesserThanOrEqualConstraint,
  },
  '>=': {
    argCount: 2,
    fn: ([a, b]) => compare(a, b) >= 0,
    functor: cmpFunctor,
    operatorKind: 'infix',
    constraint: greaterThanOrEqualConstraint,
  },
};
