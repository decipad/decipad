// eslint-disable-next-line no-restricted-imports
import {
  addC,
  divC,
  mulC,
  intersection,
  getDomain,
  makeDomain,
  eqC,
  subC,
} from '@decipad/language-logic';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import * as Priorities from './priorities';
import { vToString } from 'libs/language-logic/src/utils';

export interface PrioritizedConstraintFn {
  constraint: logic.ConstraintFn;
  priority: number;
  overflows: boolean;
}

export const addConstraint: PrioritizedConstraintFn = {
  priority: Priorities.EQUALITY,
  constraint: addC,
  overflows: true,
};

export const subConstraint: PrioritizedConstraintFn = {
  priority: Priorities.EQUALITY,
  constraint: subC,
  overflows: true,
};

export const mulConstraint: PrioritizedConstraintFn = {
  priority: Priorities.EQUALITY,
  constraint: mulC,
  overflows: true,
};

export const divConstraint: PrioritizedConstraintFn = {
  priority: Priorities.EQUALITY,
  constraint: divC,
  overflows: true,
};

export type BinaryOpConstraintFn = (
  p: logic.Package,
  a: logic.Val | logic.LogicVar,
  da: logic.DomainObject,
  b: logic.Val | logic.LogicVar,
  db: logic.DomainObject
) => logic.Package | false;

export type BinaryOpConstraintHelperFn = (
  fn: BinaryOpConstraintFn
) => logic.ConstraintFn;

export const binaryOpConstraint: BinaryOpConstraintHelperFn =
  (fn) => (x, y) => (p) => {
    const wx = p.find(x);
    const wy = p.find(y);
    const dx = getDomain(p, wx);
    const dy = getDomain(p, wy);
    if (!dx || !dy) return false;
    return fn(p, x, dx, y, dy);
  };

export const lesserThanOrEqualConstraint: PrioritizedConstraintFn = {
  constraint: binaryOpConstraint((p, x, dx, y, dy) => {
    console.log('lesserThanOrEqualConstraint', vToString(x), vToString(y));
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
  }),
  priority: Priorities.INEQUALITY,
  overflows: false,
};

export const greaterThanOrEqualConstraint: PrioritizedConstraintFn = {
  ...lesserThanOrEqualConstraint,
  constraint: (x, y) => lesserThanOrEqualConstraint.constraint(y, x),
};

export const eqConstraint: PrioritizedConstraintFn = {
  constraint: eqC,
  priority: Priorities.EQUALITY,
  overflows: false,
};
