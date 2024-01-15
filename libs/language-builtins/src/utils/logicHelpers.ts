// eslint-disable-next-line no-restricted-imports
import { getDomain } from '@decipad/language-logic';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';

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
