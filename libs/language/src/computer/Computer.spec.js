import { InferError, Type } from '../type';

import {
  unparsedProgram,
  program,
  deeperProgram,
  programContainingError,
} from './testutils';
import { TestComputationRealm } from './ComputationRealm';
import { computeProgram, Computer } from './Computer';

let computer;
beforeEach(() => {
  computer = new Computer();
});

it('computes a thing', async () => {
  const res = await computer.compute(unparsedProgram, ['block-AB', 'block-D']);

  expect(res).toEqual({
    type: 'compute-response',
    updates: [
      {
        blockId: 'block-AB',
        isSyntaxError: false,
        results: [
          {
            blockId: 'block-AB',
            statementIndex: 0,
            value: 0,
            valueType: Type.Number,
          },
          {
            blockId: 'block-AB',
            statementIndex: 1,
            value: 1,
            valueType: Type.Number,
          },
        ],
      },
      {
        blockId: 'block-D',
        isSyntaxError: false,
        results: [
          {
            blockId: 'block-D',
            statementIndex: 0,
            value: 111,
            valueType: Type.Number,
          },
        ],
      },
    ],
  });
});

it('retrieves syntax errors', async () => {
  expect(
    await computer.compute([
      {
        id: 'wrongblock',
        source: 'Syntax --/-- Error',
      },
    ])
  ).toEqual({
    type: 'compute-response',
    updates: [
      {
        blockId: 'wrongblock',
        isSyntaxError: true,
        results: [],
      },
    ],
  });
});

const testCompute = (program, ...locations) =>
  // The TestComputationRealm always returns that the thing is in cache already
  // this means that only targets get recomputed
  computeProgram(program, locations, new TestComputationRealm());

it('infers+evaluates a program', async () => {
  expect(await testCompute(program, 'block-0')).toEqual([
    {
      blockId: 'block-0',
      isSyntaxError: false,
      results: [
        {
          blockId: 'block-0',
          statementIndex: 0,
          valueType: Type.Number,
          value: 1,
        },
        {
          blockId: 'block-0',
          statementIndex: 1,
          valueType: Type.Number,
          value: 123,
        },
      ],
    },
  ]);
});

it('infers+evaluates a deep program', async () => {
  expect(await testCompute(deeperProgram, 'block-2')).toEqual([
    {
      blockId: 'block-2',
      isSyntaxError: false,
      results: [
        {
          blockId: 'block-2',
          statementIndex: 0,
          valueType: Type.Number,
          value: 2,
        },
        {
          blockId: 'block-2',
          statementIndex: 1,
          valueType: Type.Number,
          value: 2,
        },
      ],
    },
  ]);
});

it('returns type errors', async () => {
  expect(
    (await testCompute(programContainingError, 'block-0'))[0].results[1]
      .valueType.errorCause
  ).toBeInstanceOf(InferError);
});

it('ignores errors in non-target, non-dependent code', async () => {
  expect(
    (await testCompute(programContainingError, 'block-0'))[0].results[1]
      .typeErrorCause
  ).toBeUndefined();
});
