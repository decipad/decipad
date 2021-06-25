import { getTargetDependencies } from './dependencies';
import { program, deeperProgram } from './testutils';

it('finds necessary pre-requisites for computing a key', () => {
  expect(getTargetDependencies(program, [[0, 0]])).toEqual([[0, 0]]);

  expect(getTargetDependencies(program, [[1, 1]])).toEqual([
    [1, 1],
    [0, 0],
  ]);

  expect(
    getTargetDependencies(program, [
      [1, 1],
      [0, 1],
    ])
  ).toEqual([
    [1, 1],
    [0, 1],
    [0, 0],
  ]);

  expect(
    getTargetDependencies(program, [
      [1, 1],
      [1, 2],
    ])
  ).toEqual([
    [1, 1],
    [1, 2],
    [0, 0],
    [1, 0],
  ]);

  expect(getTargetDependencies(deeperProgram, [[2, 1]])).toEqual([
    [2, 1],
    [2, 0],
    [1, 0],
  ]);
});
