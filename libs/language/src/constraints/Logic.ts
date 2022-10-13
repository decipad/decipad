/* eslint-disable camelcase */
import { inf, minus_inf } from './consts';
import { get_domain, intersection, make_domain, REAL_DOMAIN } from './Domain';
import { Package } from './Package';
import { make_constraint } from './Constraint'

const goal_construct = (fn, args, name) {
  const c = make_constraint(fn, args, name);
  return (p: Package) => {
    const pc = p.extend_constraint(c);
    const p2 = c.proc(pc);
    if (p2) return logic.win(p2);
    else return logic.fail();
  };
}


export const clpr = {
  dom(x, min: number, max: number) {
    return (p: Package) => {
      const d = make_domain(min, max);
      const wx = p.walk(x);
      const dx = get_domain(p, x);
      const di = intersection(dx, d);
      // di returns false when it fails
      // in that case, the goal will fail
      if (di) return logic.win(p.extend_domain(x, di));
      else return logic.fail();
    };
  },
  add(x, y, z) {
    return goal_construct(add_c, [x, y, z], '+');
  },
  sub(x, y, z) {
    return clpr.add(z, y, x); // x-y=z is the same as x=z+y
  },
  mul(x, y, z) {
    return goal_construct(mul_c, [x, y, z], '*');
  },
  div(x, y, z) {
    return clpr.mul(z, y, x); // x/y=z is the same as x=z*y
  },
  less_equal(x, y) {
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
}


export const less_equal_c = (x, y) => {
  return (p) => {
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

export const add_c = (x, y, z) => {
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

export const mul_c = (x, y, z) => {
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

// constructs a goal from constraint parameters
