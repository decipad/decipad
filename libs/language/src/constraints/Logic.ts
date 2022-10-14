/* eslint-disable camelcase */
import { inf, minus_inf } from './consts';
import { Domain, get_domain, intersection, make_domain } from './Domain';
import { EMPTY_PACKAGE, Package } from './Package';
import { ConstraintFn, run_constraints } from './Constraint';
import { EMPTY_STREAM, make_stream } from './Stream';
import { is_lvar, LogicVar } from './LogicVar';
import { make_binding, Val } from './Binding';
import { Frame } from './Frame';
import { is_logic_list, LogicList } from './LogicList';
import { Goal, goal_construct } from './Goal';

export const dom = (x: LogicVar, min: number, max: number) => {
  return (p: Package) => {
    const d = make_domain(min, max);
    // const wx = p.walk(x);
    const dx = get_domain(p, x);
    const di = intersection(dx, d);
    // di returns false when it fails
    // in that case, the goal will fail
    if (di) return win(p.extend_domain(x, di));
    else return fail();
  };
};

export const add = (
  x: LogicVar | Val,
  y: LogicVar | Val,
  z: LogicVar | Val
) => {
  return goal_construct(add_c, [x, y, z], '+');
};

export const sub = (
  x: LogicVar | Val,
  y: LogicVar | Val,
  z: LogicVar | Val
) => {
  return add(z, y, x); // x-y=z is the same as x=z+y
};

export const mul = (
  x: LogicVar | Val,
  y: LogicVar | Val,
  z: LogicVar | Val
) => {
  return goal_construct(mul_c, [x, y, z], '*');
};

export const div = (
  x: LogicVar | Val,
  y: LogicVar | Val,
  z: LogicVar | Val
) => {
  return mul(z, y, x); // x/y=z is the same as x=z*y
};

export const less_equal = (x: LogicVar | Val, y: LogicVar | Val): Goal => {
  return goal_construct(less_equal_c, [x, y], '<=');
};

export const less_equal_c: ConstraintFn = (
  x: LogicVar | Val,
  y: LogicVar | Val
) => {
  return (p: Package) => {
    const wx = p.find(x);
    const wy = p.find(y);
    const dx = get_domain(p, wx);
    const dy = get_domain(p, wy);
    const di = intersection(dx, make_domain(minus_inf, dy.max));
    if (di) {
      const di2 = intersection(dy, make_domain(dx.min, inf));
      if (di2) {
        const p1 = p.extend_domain(x, di);
        const p2 = p1.extend_domain(y, di2);
        return p2;
      }
    }
    return false;
  };
};

export const add_c: ConstraintFn = (
  x: LogicVar | Val,
  y: LogicVar | Val,
  z: LogicVar | Val
) => {
  // X + Y = Z
  // z=x+y
  // x=z-y
  // y=z-x
  return (p: Package) => {
    const wx = p.find(x);
    const wy = p.find(y);
    const wz = p.find(z);
    let dx: Domain | false = get_domain(p, wx);
    let dy: Domain | false = get_domain(p, wy);
    let dz: Domain | false = get_domain(p, wz);
    dz = intersection(dz, dx.add(dy));
    if (dz) {
      dx = intersection(dx, dz.sub(dy));
      if (dx) {
        dy = intersection(dy, dz.sub(dx));
        if (dy) {
          return p
            .extend_domain(x, dx)
            .extend_domain(y, dy)
            .extend_domain(z, dz);
        }
      }
    }
    return false;
  };
};

export const mul_c: ConstraintFn = (
  x: LogicVar | Val,
  y: LogicVar | Val,
  z: LogicVar | Val
) => {
  // X * Y = Z
  // z=x*y
  // x=z/y
  // y=z/x
  return (p: Package): Package | false => {
    const wx = p.find(x);
    const wy = p.find(y);
    const wz = p.find(z);
    let dx: Domain | false = get_domain(p, wx);
    let dy: Domain | false = get_domain(p, wy);
    let dz: Domain | false = get_domain(p, wz);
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
                .extend_domain(x, dx)
                .extend_domain(y, dy)
                .extend_domain(z, dz);
            }
          }
        }
      }
    }
    return false;
  };
};

export const nil = EMPTY_PACKAGE; // a goal needs a package; therefore it initially receives 'nil' (the first package)

export const unify = (
  a: LogicVar | LogicList | Val | undefined,
  b: LogicVar | LogicList | Val | undefined,
  frame: Frame | false
): Frame | false => {
  if (frame === false) return false;
  a = frame.find(a);
  b = frame.find(b);
  if (a === b) return frame;
  else if (is_lvar(a)) {
    // is variable
    return frame.extend(make_binding(a, b as Val));
  } else if (is_lvar(b)) {
    // is variable
    return frame.extend(make_binding(b, a as Val));
  } else if (is_logic_list(a) && is_logic_list(b)) {
    // are both lists
    // match two arrays
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; ++i) {
      frame = unify(a[i], b[i], frame);
    }
    return frame;
  } else return false;
};

/*
	a goal/relation takes a package and returns a stream of packages (an empty stream stands for a 'fail'/'false' goal)
*/

export const eq = (
  a: LogicVar | LogicList | Val,
  b: LogicVar | LogicList | Val
) => {
  // 'goal' version of unify
  return (p: Package) => {
    const f = p.frame;
    const f2 = unify(a, b, f);
    if (f2) {
      const p2 = p.set_frame(f2);
      if (f === f2 || p.store.is_empty()) {
        return win(p2);
      }
      // check constraints first
      const p3 = run_constraints(p2.store, p2);
      console.log('p3', p3);
      if (p3) {
        return win(p3);
      }
    }
    return fail();
  };
};

export const win = (pack: Package) => make_stream(pack || nil);

export const fail = () => EMPTY_STREAM;
