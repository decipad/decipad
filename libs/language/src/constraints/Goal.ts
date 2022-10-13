import { Frame } from './Frame';
import { logic, win, fail, nil, eq } from './Logic';
import { inf } from './consts';
import { is_lvar, LogicVar } from './LogicVar';
import { Package } from './Package';

type Goal = (f: Frame) => Frame;

export const disj =
  (g1: Goal, g2: Goal): Goal =>
  (f: Frame) =>
    g1(f).append(g2(f));

export const or = (...args) => {
  if (args.length === 0) return fail;
  if (args.length === 1) return args[0];
  const g = disj(args[0], or(...args.slice(1)));
  return g;
};

export const conj = (g1: Goal, g2: Goal) => (f: Frame) => {
  const s1 = g1(f);
  return s1
    .map((f) => {
      return g2(f);
    })
    .flatten();
};

export const and = (...args: Goal[]) => {
  if (args.length === 0) return win;
  if (args.length === 1) return args[0];
  return conj(args[0], and(...args.slice(1)));
};

export const implies = (g1: Goal, g2: Goal, g3: Goal) => {
  // g1 -> g2 ; g3
  return (p: Package) => {
    const s1 = g1(p);
    if (s1.is_empty()) return g3 ? g3(p) : win(p);
    else
      return s1
        .map((p) => {
          return g2(p);
        })
        .flatten();
  };
};

/*
	non-fundamental goals
*/

const _between = (a: number, b: number, x) => {
  if (a > b) return fail;
  else return disj(logic.eq(x, a), between(a + 1, b, x));
};

export const between = (a: number, b: number, x) => {
  return _between(a, b, x);
};

export const run = (g, v1: LogicVar | LogicVar[], n = inf) => {
  // runs goal getting the first n results of variables
  // n is optional (n=n or infinity)
  // v is variable or array of variables
  let s = g(nil);
  const result = [];
  const vs = Array.isArray(v1) ? v1 : [v1];
  for (let i = 0; i < n && !s.is_empty(); ++i) {
    const pack = s.first;
    const { frame } = pack;
    // get array of variables into result
    const vals = [];
    for (const v of vs) {
      const v2 = frame.walk(v);
      const _temp = is_lvar(v2) ? get_value(v2) : v2;
      vals.push(_temp);
    }
    result.push(vals);
    s = s.rest();
  }
  return result;
};
