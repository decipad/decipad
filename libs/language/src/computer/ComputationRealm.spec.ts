import { ComputationRealm, findReassignments } from './ComputationRealm';
import { wrappedParse } from './parse';
import { program } from './testutils';
import { IdentifiedBlock } from './types';

const parse = (...sources: string[]) =>
  sources.map((source, i) => {
    const parsed = wrappedParse({
      id: 'block-' + i,
      source,
    }) as IdentifiedBlock;
    expect(parsed.block).toBeDefined();
    return parsed.block;
  });

let realm: ComputationRealm;
let evictStatementSpy: any;
beforeEach(() => {
  realm = new ComputationRealm();
  evictStatementSpy = jest.spyOn(realm, 'evictStatement');
});

it('findReassignments finds variables which are reassigned', () => {
  const testWithUnchangedAst = (ast: AST.Block[]) =>
    findReassignments(
      // old program
      ast,
      // new program
      ast
    );

  expect(testWithUnchangedAst(parse('A = 0'))).toEqual([]);

  expect(
    testWithUnchangedAst(parse('A = 1', 'Unrelated = 2', 'A = 4'))
  ).toEqual([
    ['block-0', 0],
    ['block-2', 0],
  ]);

  // Find A which has been removed
  expect(findReassignments(parse('A = 0', 'A = 1'), parse('B = 1'))).toEqual([
    ['block-0', 0],
    ['block-1', 0],
  ]);
});

it('evictStatement', () => {
  realm.locCache.add(['block-0', 1]);
  realm.inferContext.stack.set('A', null as any);

  // Delete from locCache
  realm.evictStatement(program, ['block-0', 1]);

  expect(realm.locCache.has(['block-0', 1])).toEqual(false);
  expect(realm.inferContext.stack.has('A')).toBe(true);

  // Delete var A
  realm.evictStatement(program, ['block-0', 0]);
  expect(realm.inferContext.stack.has('A')).toBe(false);
});

describe('evictCache', () => {
  const expectChangedBlocks = (...indices: number[]) => {
    expect(evictStatementSpy).toHaveBeenCalledTimes(indices.length);

    for (const index of indices) {
      expect(evictStatementSpy).toHaveBeenCalledWith(expect.anything(), [
        'block-' + index,
        0,
      ]);
    }
  };

  it('evicts location and symbol cache for changed stuff and dependent stuff', () => {
    const oldProgram = parse('A = 1', 'B = A + 10', 'B + 9', 'A + 1');
    const newProgram = parse('A = 1', 'B = A + 99', 'B + 9', 'A + 1');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(1, 2);
  });

  it('evicts non-symbol usages', () => {
    const oldProgram = parse('A = 1', 'A + 1');
    const newProgram = parse('A = 9', 'A + 1');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(0, 1);
  });

  it('evicts non-symbol locs which changed', () => {
    const oldProgram = parse('A = 1', 'A + 1');
    const newProgram = parse('A = 1', 'A + 9');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(1);
  });

  it('propagates to deps of disappearing variables', () => {
    const oldProgram = parse('A = 1', 'A + 1');
    const newProgram = parse('NotA = 1', 'A + 9');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(0, 1);
  });

  it('propagates to deps of disappearing variables (2)', () => {
    const oldProgram = parse('A = 1', 'A + 1');
    const newProgram = parse('NotA = 1', 'A + 1');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(0, 1);
  });

  it('deals with a variable being moved elsewhere', () => {
    const oldProgram = parse('A = 1', 'B = 2', 'A + 1');
    const newProgram = parse('B = 2', 'A = 1', 'A + 1');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(0, 1, 2);
  });

  it('deals with a variable with the same name appearing', () => {
    const oldProgram = parse('A = 1', 'B = 2', 'A + 1');
    const newProgram = parse('A = 1', 'A = 9', 'A + 1');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(0, 1, 2);
  });

  it('deals with a variable with the same name appearing (2)', () => {
    const oldProgram = parse('A = 1', 'A + 1');
    const newProgram = parse('A = 1', 'A + 1', 'A = 9');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(0, 1); // block 2 doesn't exist in the old program
  });

  it('deals with a dependency loop', () => {
    const oldProgram = parse('A = B', 'B = A');
    const newProgram = parse('A = B + 9', 'B = A + 9');

    realm.evictCache(oldProgram, newProgram);

    expectChangedBlocks(0, 1);
  });
});
