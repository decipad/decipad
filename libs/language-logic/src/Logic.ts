/* eslint-disable no-use-before-define */
import DeciNumber from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import { Domain, getDomain, intersection, makeDomain } from './Domain';
import { Package } from './LogicPackage';
import { runConstraints } from './Constraint';
import { isLvar } from './LogicVar';
import { makeBinding } from './Binding';
import { makeGoal } from './Goal';
import { isLogicNumber, vToString } from './utils';
import { equals } from './Infinity';
import { win, fail } from './logicUtils';
import stringify from 'json-stringify-safe';

export const dom = (x: logic.LogicVar, min: DeciNumber, max: DeciNumber) => {
  return (p: Package) => {
    const d = makeDomain(min, max);
    // const wx = p.walk(x);
    const dx = getDomain(p, x);
    const di = intersection(dx, d);
    // di returns false when it fails
    // in that case, the goal will fail
    if (di) return win(p.extendDomain(x, di));
    return fail();
  };
};

export const add = (
  x: logic.LogicVar | logic.Val,
  y: logic.LogicVar | logic.Val,
  z: logic.LogicVar | logic.Val
) => {
  return makeGoal(addC, [x, y, z], '+');
};

export const sub = (
  x: logic.LogicVar | logic.Val,
  y: logic.LogicVar | logic.Val,
  z: logic.LogicVar | logic.Val
) => {
  return add(z, y, x); // x-y=z is the same as x=z+y
};

export const mul = (
  x: logic.LogicVar | logic.Val,
  y: logic.LogicVar | logic.Val,
  z: logic.LogicVar | logic.Val
) => {
  return makeGoal(mulC, [x, y, z], '*');
};

export const div = (
  x: logic.LogicVar | logic.Val,
  y: logic.LogicVar | logic.Val,
  z: logic.LogicVar | logic.Val
) => {
  return mul(z, y, x); // x/y=z is the same as x=z*y
};

export const lessEqual = (
  x: logic.LogicVar | logic.Val,
  y: logic.LogicVar | logic.Val
): logic.Goal => {
  return makeGoal(lessEqualC, [x, y], '<=');
};

export const lessEqualC: logic.ConstraintFn = (
  x: logic.LogicVar | logic.Val,
  y: logic.LogicVar | logic.Val
) => {
  return (p: logic.Package) => {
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

export const addC: logic.ConstraintFn = (x, y, z) => {
  // X + Y = Z
  // z=x+y
  // x=z-y
  // y=z-x
  return (p: logic.Package) => {
    console.log('addC', stringify(x), stringify(y), stringify(z));
    const wx = p.find(x);
    const wy = p.find(y);
    const wz = p.find(z);
    let dx: logic.Domain = getDomain(p, wx);
    let dy: logic.Domain = getDomain(p, wy);
    let dz: logic.Domain = getDomain(p, wz);
    if (!dx || !dy || !dz) return false;
    dz = intersection(dz, dx.add(dy));
    if (dz) {
      dx = intersection(dx, dz.sub(dy));
      if (dx) {
        dy = intersection(dy, dz.sub(dx));
        if (dy) {
          return p.extendDomain(x, dx).extendDomain(y, dy).extendDomain(z, dz);
        }
      }
    }
    return false;
  };
};

export const subC: logic.ConstraintFn = (x, y, z) => addC(z, y, x);

export const mulC: logic.ConstraintFn = (
  x: logic.LogicVar | logic.Val,
  y: logic.LogicVar | logic.Val,
  z: logic.LogicVar | logic.Val
) => {
  // X * Y = Z
  // z=x*y
  // x=z/y
  // y=z/x
  return (p: logic.Package): logic.Package | false => {
    const wx = p.find(x);
    const wy = p.find(y);
    const wz = p.find(z);
    let dx: Domain | false = getDomain(p, wx);
    let dy: Domain | false = getDomain(p, wy);
    let dz: Domain | false = getDomain(p, wz);
    if (!dx || !dy || !dz) return false;
    dz = intersection(dz, dx.mul(dy));
    if (dz) {
      const divided = dz.div(dy);
      if (divided) {
        dx = intersection(dx, divided);
        if (dx) {
          const divided2 = dz.div(dx);
          if (divided2) {
            dy = intersection(dy, divided2);
            if (dy) {
              return p
                .extendDomain(x, dx)
                .extendDomain(y, dy)
                .extendDomain(z, dz);
            }
          }
        }
      }
    }
    return false;
  };
};

export const divC: logic.ConstraintFn = (x, y, z) => mulC(z, y, x);

export const unify = (
  _a: logic.LogicVar | logic.Val | undefined,
  _b: logic.LogicVar | logic.Val | undefined,
  frame: logic.Frame | false
): logic.Frame | false => {
  if (frame === false) return false;
  const a = frame.find(_a);
  const b = frame.find(_b);
  if (a === b || (isLogicNumber(a) && isLogicNumber(b) && equals(a, b)))
    return frame;
  if (isLvar(a)) {
    // is variable
    return frame.extend(makeBinding(a, b as logic.Val | undefined));
  }
  if (isLvar(b)) {
    // is variable
    return frame.extend(makeBinding(b, a));
  }
  return false;
};

/*
	a goal/relation takes a package and returns a stream of packages (an empty stream stands for a 'fail'/'false' goal)
*/

export const eqC: logic.ConstraintFn = (a, b) => (p: logic.Package) => {
  const f = p.frame;
  const f2 = unify(a, b, f);
  if (f2) {
    console.log('eqC', vToString(a), vToString(b));
    const p2 = p.setFrame(f2);
    if (f === f2 || p.store.isEmpty()) {
      console.log('eqC A');
      return p2;
    }
    console.log('eqC B');
    return runConstraints(p2.store, p2);
  }
  return false;
};

export const eq = (
  a: logic.LogicVar | logic.Val,
  b: logic.LogicVar | logic.Val
) => makeGoal(eqC, [a, b], '=');
