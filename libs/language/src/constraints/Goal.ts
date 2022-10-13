import { Frame } from './Frame';
import { logic, win, fail } from './Logic';

type Goal = (f: Frame) => Goal;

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

export const and = (...args) => {
  if (args.length === 0) return win;
  if (args.length === 1) return args[0];
  const g = conj(args[0], and(...args.slice(1)));
  return g;
};

export const implies = (g1: Goal, g2: Goal, g3: Goal) => {
  // g1 -> g2 ; g3
  return (p) => {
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
