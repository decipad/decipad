import { IndexNames } from './common';
import { getReductionPlan } from './getReductionPlan';
import { build, Type } from '../type';

const testReduction = async (
  cardinalities: number[],
  expectedCardinalities: number[],
  indexNames: IndexNames
) => {
  // getReductionPlan wants something that's instanceof Column
  const mockCardinality = async (
    cardinality: number,
    index: string | null
  ): Promise<Type> => {
    if (cardinality === 1) {
      return build.string();
    } else {
      return build.column(
        await mockCardinality(cardinality - 1, null),
        123,
        index
      );
    }
  };

  const whichToReduce = getReductionPlan(
    await Promise.all(
      cardinalities.map((cardinality, index) =>
        mockCardinality(cardinality, indexNames[index])
      )
    ),
    expectedCardinalities
  );

  return whichToReduce.flatMap((doReduce, index) => (doReduce ? [index] : []));
};

it('figures out what to reduce first', async () => {
  expect(await testReduction([1, 3], [1, 2], [null, null])).toEqual([1]);
  expect(await testReduction([2, 2], [1, 2], [null, null])).toEqual([0]);
});

it('given two possible, unnamed dimensions, picks both', async () => {
  expect(await testReduction([2, 3], [1, 2], [null, null])).toEqual([0, 1]);
});

it('gives priority to indices', async () => {
  expect(await testReduction([2, 2], [1, 1], [null, 'Index'])).toEqual([1]);
  expect(await testReduction([2, 2], [1, 1], ['Index', null])).toEqual([0]);
});

it('iterates two same-named indices at once', async () => {
  expect(await testReduction([2, 2], [1, 1], ['Same', 'Same'])).toEqual([0, 1]);
});

it('can also find nothing to do', async () => {
  expect(await testReduction([1, 1], [1, 1], [null, null])).toEqual([]);
  expect(await testReduction([1, 1], [1, 1], ['Idx', 'Idx'])).toEqual([]);
  expect(await testReduction([2, 2], [2, 2], ['Idx', 'Idx'])).toEqual([]);
  expect(await testReduction([2, 2], [2, 2], [null, 'Idx'])).toEqual([]);
});

it('if an index is already fully reduced, goes to the next one', async () => {
  expect(await testReduction([2, 3], [2, 2], ['Idx', null])).toEqual([1]);
});

it('and what if an index can be recursed on one end, but not both?', async () => {
  expect(await testReduction([2, 3], [2, 2], ['Idx', 'Idx'])).toEqual([1]);
});

it('can choose the first index if two different ones are given and available', async () => {
  expect(
    await testReduction([2, 1, 2], [1, 1, 1], ['IndexOne', null, 'IndexTwo'])
  ).toEqual([0]);
});

describe('multi-index arguments', () => {
  interface MockArg {
    indices: IndexNames;
    targetCardinality?: number;
  }
  const testMultiIndexReduction = async (...mockArgs: MockArg[]) => {
    const mockType = async (indices: IndexNames): Promise<Type> => {
      if (!indices.length) {
        return build.number();
      } else {
        const [index, ...nextIndices] = indices;
        return build.column(await mockType(nextIndices), 123, index);
      }
    };

    return getReductionPlan(
      await Promise.all(mockArgs.map((a) => mockType(a.indices))),
      mockArgs.map((a) => a.targetCardinality ?? 1)
    ).join(', ');
  };

  it('Supports arguments with more than one index', async () => {
    expect(
      await testMultiIndexReduction({ indices: ['X', 'Y', 'Z'] })
    ).toMatchInlineSnapshot(`"true"`);
  });

  it('Finds a common index', async () => {
    expect(
      await testMultiIndexReduction(
        { indices: ['X', 'Y'] },
        { indices: ['X', 'Y'] }
      )
    ).toMatchInlineSnapshot(`"true, true"`);
  });

  it('Finds a common index even if it is out of order', async () => {
    expect(
      await testMultiIndexReduction(
        { indices: ['X', 'Y'] },
        { indices: ['Rows', 'Y'] }
      )
    ).toMatchInlineSnapshot(`"true, true"`);
  });

  it('Supports null index names', async () => {
    expect(
      await testMultiIndexReduction({ indices: [null] }, { indices: [null] })
    ).toMatchInlineSnapshot(`"true, true"`);
  });
});
