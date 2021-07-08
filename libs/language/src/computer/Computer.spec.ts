import produce from 'immer';

import {
  unparsedProgram,
  program,
  deeperProgram,
  programContainingError,
  simplifyInBlockResults,
  simplifyComputeResponse,
} from './testutils';
import { ComputationRealm } from './ComputationRealm';
import { computeProgram, Computer } from './Computer';
import { ValueLocation } from './types';
import { getSomeBlockLocations } from './utils';

let computer: Computer;
beforeEach(() => {
  computer = new Computer();
});

const computeOnTestComputer = async (program: Parser.UnparsedBlock[]) =>
  simplifyComputeResponse(await computer.compute({ program }));

it('computes a thing', async () => {
  const res = await computeOnTestComputer(unparsedProgram);

  expect(res).toEqual([
    'block-AB/0 -> 0',
    'block-AB/1 -> 1',
    'block-C/0 -> 11',
    'block-D/0 -> 111',
  ]);
});

it('retrieves syntax errors', async () => {
  expect(
    await computeOnTestComputer([
      {
        id: 'wrongblock',
        source: 'Syntax --/-- Error',
      },
    ])
  ).toEqual(['wrongblock -> Syntax Error']);
});

const testCompute = async (program: AST.Block[], ...cachedBlocks: string[]) =>
  simplifyInBlockResults(
    await computeProgram(
      program,
      new ComputationRealm(getSomeBlockLocations(program, cachedBlocks))
    )
  );

it('infers+evaluates a program', async () => {
  expect(await testCompute(program, 'block-1')).toEqual([
    'block-0/0 -> 1',
    'block-0/1 -> 123',
  ]);
});

it('infers+evaluates a deep program', async () => {
  expect(await testCompute(deeperProgram)).toEqual([
    'block-0/0 -> 1',
    'block-0/1 -> 123',
    'block-1/0 -> 2',
    'block-1/1 -> 2',
    'block-1/2 -> 3',
    'block-2/0 -> 2',
    'block-2/1 -> 2',
  ]);
});

it('returns type errors', async () => {
  expect(await testCompute(programContainingError)).toEqual([
    'block-0/0 -> 1',
    'block-0/1 -> Type Error',
    'block-0/2 -> 2',
    'block-0/3 -> Type Error',
  ]);
});

it('honours cache', async () => {
  // Fill in cache
  await computeOnTestComputer(unparsedProgram);

  // Nothing is new
  expect(await computeOnTestComputer(unparsedProgram)).toEqual([]);

  // Change C
  const changedC = produce(unparsedProgram, (program) => {
    program[1].source = 'C = B + 10.1';
  });
  expect(await computeOnTestComputer(changedC)).toMatchObject([
    'block-C/0 -> 11.1',
    'block-D/0 -> 111.1',
  ]);

  // Break it by removing B
  const broken = produce(unparsedProgram, (program) => {
    program[0].source = 'A = 0.5';
  });
  expect(await computeOnTestComputer(broken)).toMatchObject([
    'block-AB/0 -> 0.5',
    'block-C/0 -> Type Error',
    'block-D/0 -> Type Error',
  ]);
});

it('can reset itself', async () => {
  // Make the cache dirty
  await computeOnTestComputer(unparsedProgram);
  expect(computer).not.toEqual(new Computer());

  computer.reset();
  expect(computer).toEqual(new Computer());
});

it('can turn a cursor location into a ValueLocation', async () => {
  await computeOnTestComputer([
    {
      id: 'id',
      source: ['A = 1', '', '', 'B = 2', 'C = 3'].join('\n'),
    },
  ]);

  const locOf = (loc: ValueLocation | null) =>
    computer.cursorPosToValueLocation(loc);

  expect(locOf(null)).toEqual(null);
  expect(locOf(['missing-id', 0])).toEqual(null);
  expect(locOf(['id', 99999])).toEqual(null);

  expect(locOf(['id', 0])).toEqual(null);
  expect(locOf(['id', 1])).toEqual(['id', 0]);
  expect(locOf(['id', 2])).toEqual(null);
  expect(locOf(['id', 3])).toEqual(null);
  expect(locOf(['id', 4])).toEqual(['id', 1]);
  expect(locOf(['id', 5])).toEqual(['id', 2]);
});
