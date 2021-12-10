import { BuiltinSpec } from '../interfaces';

export const reducerOperators: { [fname: string]: BuiltinSpec } = {
  total: {
    argCount: 1,
    argCardinalities: [2],
    isReducer: true,
    fn: (nums: number[]) => nums.reduce((a, b) => a + b, 0),
    functor: ([nums]) => nums.reduced().isScalar('number'),
  },
  sum: {
    aliasFor: 'total',
  },
};
