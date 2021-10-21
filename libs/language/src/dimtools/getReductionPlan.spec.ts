import { IndexNames } from './common';
import { getReductionPlan } from './getReductionPlan';

const testReduction = (
  cardinalities: number[],
  expectedCardinalities: number[],
  indexNames: IndexNames
) => {
  const { whichToReduce } = getReductionPlan(
    cardinalities.map((cardinality) => ({ cardinality })),
    expectedCardinalities,
    indexNames
  );

  return whichToReduce.flatMap((doReduce, index) => (doReduce ? [index] : []));
};

it('figures out what to reduce first', () => {
  expect(testReduction([1, 3], [1, 2], [null, null])).toMatchInlineSnapshot(`
    Array [
      1,
    ]
  `);

  expect(testReduction([2, 2], [1, 2], [null, null])).toMatchInlineSnapshot(`
    Array [
      0,
    ]
  `);
});

it('given two possible dimensions, picks both', () => {
  expect(testReduction([2, 3], [1, 2], [null, null])).toMatchInlineSnapshot(`
    Array [
      0,
      1,
    ]
  `);
});

it('gives priority to indices', () => {
  expect(testReduction([2, 2], [1, 1], [null, 'Index'])).toMatchInlineSnapshot(`
    Array [
      1,
    ]
  `);

  expect(testReduction([2, 2], [1, 1], ['Index', null])).toMatchInlineSnapshot(`
    Array [
      0,
    ]
  `);
});

it('iterates two same-named indices at once', () => {
  expect(testReduction([2, 2], [1, 1], ['Same', 'Same']))
    .toMatchInlineSnapshot(`
      Array [
        0,
        1,
      ]
    `);
});

it('can also find nothing to do', () => {
  expect(testReduction([1, 1], [1, 1], [null, null])).toMatchInlineSnapshot(
    `Array []`
  );

  expect(testReduction([1, 1], [1, 1], ['Idx', 'Idx'])).toMatchInlineSnapshot(
    `Array []`
  );

  expect(testReduction([2, 2], [2, 2], ['Idx', 'Idx'])).toMatchInlineSnapshot(
    `Array []`
  );

  expect(testReduction([2, 2], [2, 2], [null, 'Idx'])).toMatchInlineSnapshot(
    `Array []`
  );
});

it('if an index is already fully reduced, goes to the next one', () => {
  expect(testReduction([2, 3], [2, 2], ['Idx', null])).toMatchInlineSnapshot(`
    Array [
      1,
    ]
  `);
});

it('and what if an index can be recursed on one end, but not both?', () => {
  expect(testReduction([2, 3], [2, 2], ['Idx', 'Idx'])).toMatchInlineSnapshot(`
    Array [
      1,
    ]
  `);
});

it('can choose the first index if two different ones are given and available', () => {
  expect(testReduction([2, 1, 2], [1, 1, 1], ['IndexOne', null, 'IndexTwo']))
    .toMatchInlineSnapshot(`
      Array [
        0,
      ]
    `);
});
