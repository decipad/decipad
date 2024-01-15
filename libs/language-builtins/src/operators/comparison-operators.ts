// eslint-disable-next-line no-restricted-imports
import {
  Type,
  InferError,
  buildType as t,
  compare,
  logic,
} from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { getDomain, intersection, makeDomain } from '@decipad/language-logic';
import { BuiltinSpec } from '../interfaces';

const cmpFunctor = async ([left, right]: Type[]) => {
  if (left.type === 'boolean') {
    return t.impossible(InferError.expectedButGot('number', left));
  }
  return Type.combine(right.sameAs(left), t.boolean());
};

const lesserThanOrEqualConstraint: logic.ConstraintFn = (x, y) => {
  return (p) => {
    const wx = p.find(x);
    const wy = p.find(y);
    const dx = getDomain(p, wx);
    const dy = getDomain(p, wy);
    if (!dx || !dy) return false;
    const di = intersection(dx, makeDomain(logic.minusInf, dy.max));
    if (di) {
      const di2 = intersection(dy, makeDomain(dx.min, logic.inf));
      if (di2) {
        const p1 = p.extendDomain(x, di);
        const p2 = p1.extendDomain(y, di2);
        return p2;
      }
    }
    return false;
  };
};

const greaterThanOrEqualConstraint: logic.ConstraintFn = (x, y) =>
  lesserThanOrEqualConstraint(y, x);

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
