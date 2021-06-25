import { Type } from '../type';

import { program, deeperProgram, programContainingError } from './testutils';
import { TestCache } from './cache';
import { computeProgram } from './ComputationGraph';

const testCompute = (program, ...locations) =>
  // The TestCache always returns that the thing is in cache already
  // this means that only targets get recomputed
  computeProgram({ program, locations }, new TestCache());

it('infers+evaluates a program', async () => {
  expect(await testCompute(program, [0, 0])).toEqual([
    {
      type: 'compute-result',
      location: [0, 0],
      valueType: Type.Number,
      value: 1,
    },
  ]);
});

it('infers+evaluates a deep program', async () => {
  expect(await testCompute(deeperProgram, [2, 1])).toEqual([
    {
      type: 'compute-result',
      location: [2, 1],
      valueType: Type.Number,
      value: 2,
    },
  ]);
});

it('returns type errors', async () => {
  expect(
    (await testCompute(programContainingError, [0, 1]))[0].typeErrorCause
  ).not.toBeNull();
});

it('ignores errors in non-target, non-dependent code', async () => {
  expect(
    (await testCompute(programContainingError, [0, 2]))[0].typeErrorCause
  ).toBeUndefined();
});
