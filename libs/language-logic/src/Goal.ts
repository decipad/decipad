/* eslint-disable camelcase */
/* eslint-disable no-underscore-dangle */
import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import { win, fail, nil } from './logicUtils';
import { isLvar } from './LogicVar';
import { makeConstraint } from './Constraint';
import { vToString } from './utils';

export const makeGoalFromConstraint = (c: logic.Constraint): logic.Goal => {
  return (p: logic.Package) => {
    const pc = p.extendConstraint(c);
    const p2 = c.proc(pc);
    if (p2) return win(p2);
    return fail();
  };
};

export const makeGoal = (
  fn: logic.ConstraintFn,
  args: Array<logic.LogicVar | logic.Val>,
  name: string
): logic.Goal => {
  return makeGoalFromConstraint(makeConstraint(fn, args, name));
};

export const disj =
  (g1: logic.Goal, g2: logic.Goal): logic.Goal =>
  (f: logic.Package) =>
    g1(f).append(g2(f));

export const or = (...args: logic.Goal[]): logic.Goal => {
  console.log(`OR ${args.length} goals`);
  if (args.length === 0) return fail;
  if (args.length === 1) return args[0];
  return disj(args[0], or(...args.slice(1)));
};

export const conj =
  (g1: logic.Goal, g2: logic.Goal): logic.Goal =>
  (f: logic.Package): logic.Stream<logic.Package> => {
    const s1 = g1(f);
    return s1.flatMap(g2);
  };

export const and = (...args: logic.Goal[]): logic.Goal => {
  if (args.length === 0) return win;
  if (args.length === 1) return args[0];
  return conj(args[0], and(...args.slice(1)));
};

export const implies = (
  g1: logic.Goal,
  g2: logic.Goal,
  g3?: logic.Goal
): logic.Goal => {
  // g1 -> g2 ; g3
  return (p: logic.Package) => {
    const s1 = g1(p);
    if (s1.isEmpty()) return g3 ? g3(p) : win(p);
    return s1.flatMap(g2);
  };
};

export type RunResult = Array<Array<undefined | boolean | logic.Val>>;

export const run = (
  g: logic.Goal,
  v1: logic.LogicVar | logic.LogicVar[],
  n = Infinity
): RunResult => {
  // runs goal getting the first n results of variables
  // n is optional (n=n or infinity)
  // v is variable or array of variables
  let s = g(nil);
  const result = [];
  const vs = Array.isArray(v1) ? v1 : [v1];
  for (let i = 0; i < n && !s.isEmpty(); ++i) {
    // eslint-disable-next-line no-await-in-loop
    const pack = s.first;
    console.log(pack?.toString());
    if (pack == null) {
      continue;
    }
    const { frame } = pack;
    // get array of variables into result
    const vals = [];
    for (const v of vs) {
      const v2 = frame.find(v);
      console.log('v2', vToString(v2));
      const _temp = isLvar(v2) ? pack.getValue(v2) : v2;
      console.log('_temp', _temp);
      vals.push(_temp);
    }
    result.push(vals);
    if (s.rest == null) {
      break;
    }
    s = getDefined(s.rest)();
  }
  return result;
};
