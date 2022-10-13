/* eslint-disable camelcase */
import { inf, minus_inf } from './consts';
import { get_domain, intersection, make_domain, REAL_DOMAIN } from './Domain';
import { EMPTY_PACKAGE, Package } from './Package';
import { make_constraint } from './Constraint'
import { Stream } from './Stream';
import { is_lvar } from './LogicVar';
import { make_binding } from './Binding';
import { Frame } from './Frame';
import { is_logic_list } from './LogicList';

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

export const nil = EMPTY_PACKAGE //a goal needs a package; therefore it initially receives 'nil' (the first package)


export const unify = (a, b, frame: Frame | false): Frame | false {
	if(frame===false)
		return false
	a = frame.walk(a)
	b = frame.walk(b)
	if(a===b)
		return frame
	else if(is_lvar(a)) //is variable
		return frame.extend(make_binding(a,b))
	else if(is_lvar(b)) //is variable
		return frame.extend(make_binding(b,a))
	else if(is_logic_list(a) && is_logic_list(b)) { //are both lists
		//match two arrays
		if(a.length!==b.length) return false;
		for(var i=0;i<a.length;++i) {
			frame = unify(a[i], b[i], frame)
		}
		return frame
	}
	else return false
}

/*
	a goal/relation takes a package and returns a stream of packages (an empty stream stands for a 'fail'/'false' goal)
*/

logic.eq = function (a, b) { //'goal' version of unify
	return function(p) {
		var f = p.frame
		var f2 = logic.unify(a, b, f)
		if(f2) {
			//if(f!=f2 && !p.domains.is_empty() && (!intersection(get_domain(p, a), get_domain(p, b)))) //take care of constraints
				//return logic.fail()
			var p2 = p.set_frame(f2)
			if(f==f2 || p.store.is_empty())
				return logic.win(p2)
			//check constraints first
			var p3 = run_constraints(p2.store, p2)
			if(p3)
				return logic.win(p3)
			else
				return logic.fail()
		}
		else
			return logic.fail()
	}
}

logic.win = function (pack) { return logic.make_stream(pack||logic.nil) }
logic.fail = function (pack) { return EMPTY_STREAM }

/*
	some functions that operate on goals
*/

logic.disj = function (g1, g2) {
	return function(f) {
		return g1(f).append(g2(f))
	}
}
logic.or = function() {
	args = Array.prototype.slice.call(arguments)
	if(args.length===0)
		return logic.fail
	if(args.length===1)
		return args[0]
	var g = logic.disj(args[0], logic.or.apply(null, args.slice(1)))
	return g
}


logic.conj = function (g1, g2) {
	return function(f) {
		var s1 = g1(f)
		return s1.map(function(f) {
			return g2(f)
		}).flatten();
	}
}
logic.and = function() {
	args = Array.prototype.slice.call(arguments)
	if(args.length===0)
		return logic.win
	if(args.length===1)
		return args[0]
	var g = logic.conj(args[0], logic.and.apply(null, args.slice(1)))
	return g
}

logic.implies = function (g1,g2,g3) { //g1 -> g2 ; g3
	return function(p) {
		var s1 = g1(p)
		if(s1.is_empty())
			return g3?g3(p):logic.win(p)
		else
			return s1.map(function(p) {
				return g2(p)
			}).flatten();
	}
}

/*
	non-fundamental goals
*/

var _between = function (a,b,x) {
	if(a>b)
		return logic.fail
	else
		return logic.disj(logic.eq(x,a), logic.between(a+1,b,x))
}

logic.between = function (a,b,x) {
	assert(typeof(a) === 'number', '#1 argument of between is number')
	assert(typeof(b) === 'number', '#2 argument of between is number')
	return _between(a,b,x)
}

logic.run = function (g, v, n) {
	//runs goal getting the first n results of variables
	//n is optional (n=n or infinity)
	//v is variable or array of variables
	assert(logic.is_lvar(v) || logic.is_array(v), '#2 of run must be variable/array')
	n = ((typeof n==='undefined')?inf:n)
	var s = g(logic.nil)
		,result = []
	for(var i=0; i<n && !s.is_empty();++i) {
		var pack = s.first
			,frame = pack.frame
		if(logic.is_lvar(v)) { //get variable into result
			var v2 = frame.walk(v)
			var _temp = logic.is_lvar(v2) ? pack.get_value(v) : v2
			result.push(_temp)
		}
		else { //get array of variables into result
			var vals = []
			for(var j=0;j<v.length;++j) {
				var v2 = frame.walk(v[j])
				var _temp = logic.is_lvar(v2) ? pack.get_value(v2) : v2
				vals.push(_temp)
			}
			result.push(vals)
		}
		s=s.rest()
	}
	return result
}

//export module to nodejs/browser
if (typeof exports !== 'undefined') {
	if (typeof module !== 'undefined' && module.exports) {
	  exports = module.exports = logic;
	}
	exports.logic = logic;
}
else {
	this.logic = logic;
}
