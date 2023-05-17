import { getDependents } from './dependents';
import { deeperProgram, implicitDepProgram, testBlocks } from '../testUtils';
import { blocksToProgramByBlock } from '../utils/blocksToProgramByBlock';

describe('getDependents', () => {
  it('finds dependents of a set of locs', () => {
    const p = deeperProgram();
    expect(getDependents(p, blocksToProgramByBlock(p), ['block-0']))
      .toMatchInlineSnapshot(`
      Array [
        "block-0",
        "block-3",
        "block-4",
      ]
    `);

    const p2 = deeperProgram();
    expect(getDependents(p2, blocksToProgramByBlock(p2), ['block-2']))
      .toMatchInlineSnapshot(`
      Array [
        "block-2",
        "block-4",
        "block-5",
        "block-6",
      ]
    `);
  });

  it('additionally finds symbols which are passed in', () => {
    const p = deeperProgram();
    expect(
      getDependents(
        [],
        blocksToProgramByBlock(p),
        ['block-0'],
        new Set(['Unused'])
      )
    ).toMatchInlineSnapshot(`
        Array [
          "block-0",
          "block-1",
          "block-3",
          "block-4",
        ]
      `);
  });

  it('marks definitions of tables when any of their columns is involved', () => {
    const blocks = testBlocks(
      'Table = {}',
      'Table.Column = 1',
      'Table2 = {}',
      'Table2.Column = Table.Column'
    );
    expect(
      getDependents(
        blocks,
        blocksToProgramByBlock(blocks),
        ['block-1'],
        new Set(['Unused'])
      )
    ).toMatchInlineSnapshot(`
      Array [
        "block-0",
        "block-1",
        "block-2",
        "block-3",
      ]
    `);
  });

  it('finds implicit previous dependencies', () => {
    const p = implicitDepProgram();
    expect(getDependents(p, blocksToProgramByBlock(p), ['block-1']))
      .toMatchInlineSnapshot(`
        Array [
          "block-1",
          "block-3",
          "block-4",
          "block-5",
          "block-6",
        ]
      `);
  });
});
