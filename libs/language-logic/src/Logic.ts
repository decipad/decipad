/* eslint-disable no-use-before-define */
import DeciNumber from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { constraints } from '@decipad/language-types';
import { Domain, getDomain, intersection, makeDomain } from './Domain';
import { Package } from './Package';
import { runConstraints } from './Constraint';
import { isLvar } from './LogicVar';
import { makeBinding } from './Binding';
import { makeGoal } from './Goal';
import { isLogicNumber } from './utils';
import { equals } from './Infinity';
import { win, fail } from './logicUtils';

export const dom = (
  x: constraints.LogicVar,
  min: DeciNumber,
  max: DeciNumber
) => {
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
  x: constraints.LogicVar | constraints.Val,
  y: constraints.LogicVar | constraints.Val,
  z: constraints.LogicVar | constraints.Val
) => {
  return makeGoal(addC, [x, y, z], '+');
};

export const sub = (
  x: constraints.LogicVar | constraints.Val,
  y: constraints.LogicVar | constraints.Val,
  z: constraints.LogicVar | constraints.Val
) => {
  return add(z, y, x); // x-y=z is the same as x=z+y
};

export const mul = (
  x: constraints.LogicVar | constraints.Val,
  y: constraints.LogicVar | constraints.Val,
  z: constraints.LogicVar | constraints.Val
) => {
  return makeGoal(mulC, [x, y, z], '*');
};

export const div = (
  x: constraints.LogicVar | constraints.Val,
  y: constraints.LogicVar | constraints.Val,
  z: constraints.LogicVar | constraints.Val
) => {
  return mul(z, y, x); // x/y=z is the same as x=z*y
};

export const lessEqual = (
  x: constraints.LogicVar | constraints.Val,
  y: constraints.LogicVar | constraints.Val
): constraints.Goal => {
  return makeGoal(lessEqualC, [x, y], '<=');
};

export const lessEqualC: constraints.ConstraintFn = (
  x: constraints.LogicVar | constraints.Val,
  y: constraints.LogicVar | constraints.Val
) => {
  return (p: constraints.Package) => {
    const wx = p.find(x);
    const wy = p.find(y);
    const dx = getDomain(p, wx);
    const dy = getDomain(p, wy);
    const di = intersection(dx, makeDomain(constraints.minusInf, dy.max));
    if (di) {
      const di2 = intersection(dy, makeDomain(dx.min, constraints.inf));
      if (di2) {
        const p1 = p.extendDomain(x, di);
        const p2 = p1.extendDomain(y, di2);
        return p2;
      }
    }
    return false;
  };
};

export const addC: constraints.ConstraintFn = (
  x: constraints.LogicVar | constraints.Val,
  y: constraints.LogicVar | constraints.Val,
  z: constraints.LogicVar | constraints.Val
) => {
  // X + Y = Z
  // z=x+y
  // x=z-y
  // y=z-x
  return (p: constraints.Package) => {
    const wx = p.find(x);
    const wy = p.find(y);
    const wz = p.find(z);
    let dx: Domain | false = getDomain(p, wx);
    let dy: Domain | false = getDomain(p, wy);
    let dz: Domain | false = getDomain(p, wz);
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

export const mulC: constraints.ConstraintFn = (
  x: constraints.LogicVar | constraints.Val,
  y: constraints.LogicVar | constraints.Val,
  z: constraints.LogicVar | constraints.Val
) => {
  // X * Y = Z
  // z=x*y
  // x=z/y
  // y=z/x
  return (p: constraints.Package): constraints.Package | false => {
    const wx = p.find(x);
    const wy = p.find(y);
    const wz = p.find(z);
    let dx: Domain | false = getDomain(p, wx);
    let dy: Domain | false = getDomain(p, wy);
    let dz: Domain | false = getDomain(p, wz);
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

export const unify = (
  _a: constraints.LogicVar | constraints.Val | undefined,
  _b: constraints.LogicVar | constraints.Val | undefined,
  frame: constraints.Frame | false
): constraints.Frame | false => {
  if (frame === false) return false;
  const a = frame.find(_a);
  const b = frame.find(_b);
  if (a === b || (isLogicNumber(a) && isLogicNumber(b) && equals(a, b)))
    return frame;
  if (isLvar(a)) {
    // is variable
    return frame.extend(makeBinding(a, b as constraints.Val | undefined));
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

export const eq = (
  a: constraints.LogicVar | constraints.Val,
  b: constraints.LogicVar | constraints.Val
) => {
  // 'goal' version of unify
  return (p: constraints.Package) => {
    const f = p.frame;
    const f2 = unify(a, b, f);
    if (f2) {
      const p2 = p.setFrame(f2);
      if (f === f2 || p.store.isEmpty()) {
        return win(p2);
      }
      // check constraints first
      const p3 = runConstraints(p2.store, p2);
      if (p3) {
        return win(p3);
      }
    }
    return fail();
  };
};
