import { TestComputationRealm } from './ComputationRealm';
import { getEvaluationPlan, getTargetDependencies } from './dependencies';
import { program, deeperProgram } from './testutils';

it('finds necessary pre-requisites for computing a key', () => {
  expect(getTargetDependencies(program, [['block-0', 0]])).toEqual([
    ['block-0', 0],
  ]);

  expect(getTargetDependencies(program, [['block-1', 1]])).toEqual([
    ['block-1', 1],
    ['block-0', 0],
  ]);

  expect(
    getTargetDependencies(program, [
      ['block-1', 1],
      ['block-0', 1],
    ])
  ).toEqual([
    ['block-1', 1],
    ['block-0', 1],
    ['block-0', 0],
  ]);

  expect(
    getTargetDependencies(program, [
      ['block-1', 1],
      ['block-1', 2],
    ])
  ).toEqual([
    ['block-1', 1],
    ['block-1', 2],
    ['block-0', 0],
    ['block-1', 0],
  ]);

  expect(getTargetDependencies(deeperProgram, [['block-2', 1]])).toEqual([
    ['block-2', 1],
    ['block-2', 0],
    ['block-1', 0],
  ]);
});

it('finds an evaluation plan', () => {
  expect(
    getEvaluationPlan(deeperProgram, ['block-2'], new TestComputationRealm())
  ).toEqual([
    [false, ['block-1', 0]],
    [true, ['block-2', 0]],
    [true, ['block-2', 1]],
  ]);
});
