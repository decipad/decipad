/* eslint-disable camelcase */
import { inf, minus_inf } from './consts';
import { get_domain, intersection, make_domain, REAL_DOMAIN } from './Domain';
import { EMPTY_PACKAGE, Package } from './Package';
import { run_constraints } from './Constraint';
import { EMPTY_STREAM, make_stream } from './Stream';
import { is_lvar, LogicVar } from './LogicVar';
import { make_binding, Val } from './Binding';
import { Frame } from './Frame';
import { is_logic_list, LogicList } from './LogicList';
import { goal_construct } from './Goal';

export const clpr = {
  dom(x: LogicVar, min: number, max: number) {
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
  },
  add(x: LogicVar | Val, y: LogicVar | Val, z: LogicVar | Val) {
    return goal_construct(add_c, [x, y, z], '+');
  },
  sub(x: LogicVar | Val, y: LogicVar | Val, z: LogicVar | Val) {
    return clpr.add(z, y, x); // x-y=z is the same as x=z+y
  },
  mul(x: LogicVar | Val, y: LogicVar | Val, z: LogicVar | Val) {
    return goal_construct(mul_c, [x, y, z], '*');
  },
  div(x: LogicVar | Val, y: LogicVar | Val, z: LogicVar | Val) {
    return clpr.mul(z, y, x); // x/y=z is the same as x=z*y
  },
  less_equal(x: LogicVar | Val, y: LogicVar | Val) {
    return goal_construct(less_equal_c, [x, y], '<=');
  },
  make_domain,
  intersection,
  get_domain,
  REAL_DOMAIN,
};

export const logic = {
  dom: clpr.dom,
  add: clpr.add,
  sub: clpr.sub,
  mul: clpr.mul,
  div: clpr.div,
  less_equal: clpr.less_equal,
  clpr,
};

export const less_equal_c = (x: LogicVar | Val, y: LogicVar | Val) => {
  return (p: Package) => {
    const wx = p.walk(x);
    const wy = p.walk(y);
    const dx = get_domain(p, wx);
    const dy = get_domain(p, wy);
    const di = intersection(dx, make_domain(minus_inf, dy.max));
    if (di) {
      const di2 = intersection(dy, make_domain(dx.min, inf));
      if (di2) {
        const p1 = p.extend_domain(x, di);
        const p2 = p1.extend_domain(y, di2);
        return p2;
      } else return false;
    } else return false;
  };
};

export const add_c = (
  x: LogicVar | Val,
  y: LogicVar | Val,
  z: LogicVar | Val
) => {
  // X + Y = Z
  // z=x+y
  // x=z-y
  // y=z-x
  return (p: Package) => {
    const wx = p.walk(x);
    const wy = p.walk(y);
    const wz = p.walk(z);
    let dx = get_domain(p, wx);
    let dy = get_domain(p, wy);
    let dz = get_domain(p, wz);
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

export const mul_c = (
  x: LogicVar | Val,
  y: LogicVar | Val,
  z: LogicVar | Val
) => {
  // X * Y = Z
  // z=x*y
  // x=z/y
  // y=z/x
  return (p: Package): Package | false => {
    const wx = p.walk(x);
    const wy = p.walk(y);
    const wz = p.walk(z);
    let dx = get_domain(p, wx);
    let dy = get_domain(p, wy);
    let dz = get_domain(p, wz);
    dz = intersection(dz, dx.mul(dy));
    if (dz) {
      dx = intersection(dx, dz.div(dy));
      if (dx) {
        dy = intersection(dy, dz.div(dx));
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

export const nil = EMPTY_PACKAGE; // a goal needs a package; therefore it initially receives 'nil' (the first package)

export const unify = (
  a: LogicVar | LogicList | Val,
  b: LogicVar | LogicList | Val,
  frame: Frame | false
): Frame | false => {
  if (frame === false) return false;
  a = frame.find(a);
  b = frame.find(b);
  if (a === b) return frame;
  else if (is_lvar(a))
    // is variable
    return frame.extend(make_binding(a, b));
  else if (is_lvar(b))
    // is variable
    return frame.extend(make_binding(b, a));
  else if (is_logic_list(a) && is_logic_list(b)) {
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
      // if(f!=f2 && !p.domains.is_empty() && (!intersection(get_domain(p, a), get_domain(p, b)))) //take care of constraints
      // return logic.fail()
      const p2 = p.set_frame(f2);
      if (f === f2 || p.store.is_empty()) return win(p2);
      // check constraints first
      const p3 = run_constraints(p2.store, p2);
      if (p3) return win(p3);
      else return fail();
    } else return fail();
  };
};

export const win = (pack: Package) => make_stream(pack || nil);

export const fail = () => EMPTY_STREAM;
