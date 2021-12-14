import Fraction from '@decipad/fraction';
import { objectToMap } from '../testUtils';
import { F, getInstanceof } from '../utils';
import { build as t } from '../type';

import { Column, FractionValue, fromJS, Value } from '../interpreter/Value';
import { Hypercube } from './hypercube';
import {
  DimensionalValue,
  getAt,
  uniqDimensions,
} from './multidimensional-utils';
import { materializeToValue } from './materialize';

const jsCol = (
  items: (Fraction | bigint | (Fraction | bigint)[] | (Fraction | bigint)[][])[]
) => fromJS(items) as Column;

const op =
  (simpleCallback: (...args: Fraction[]) => Fraction) => (args: Value[]) =>
    fromJS(
      simpleCallback(
        ...args.map((a) => getInstanceof(a, FractionValue).getData())
      )
    );

const multiDimX = new Hypercube(
  op((a) => a),
  DimensionalValue.fromColAndDim(jsCol([1n, 2n, 3n]), 'X')
);

const multiDimXTwice = new Hypercube(
  op((a, b) => a.div(b)),
  DimensionalValue.fromColAndDim(jsCol([1n, 2n, 3n]), 'X'),
  DimensionalValue.fromColAndDim(jsCol([2n, 4n, 6n]), 'X')
);

const multidimDivision = new Hypercube(
  op((a, b) => a.div(b)),
  DimensionalValue.fromColAndDim(jsCol([100n, 200n, 300n]), 'X'),
  DimensionalValue.fromColAndDim(jsCol([1n, 2n, 3n]), 'Y')
);

const anonDimHaver = new Hypercube(
  op((a) => a),
  DimensionalValue.fromColAndDim(jsCol([1n, 2n, 3n]), 0)
);

const twoAnonDims = new Hypercube(
  op((a, b) => a.add(b)),
  DimensionalValue.fromColAndDim(jsCol([1n, 2n, 3n]), 0),
  DimensionalValue.fromColAndDim(jsCol([10n, 100n, 1000n]), 1)
);

it('uniqDimensions can find out what dimensions are involved and give them to ya', () => {
  expect(uniqDimensions(multiDimX.dimensions)).toEqual([
    { dimensionLength: 3, dimensionId: 'X' },
  ]);
  expect(uniqDimensions(multidimDivision.dimensions)).toEqual([
    { dimensionLength: 3, dimensionId: 'X' },
    { dimensionLength: 3, dimensionId: 'Y' },
  ]);
});

describe('getAt', () => {
  it('can get a deep key from the MD', async () => {
    expect((await multiDimX.lowLevelGet(1)).getData()).toEqual(F(2));
    expect((await multidimDivision.lowLevelGet(0, 1)).getData()).toEqual(F(50));

    await expect(async () =>
      (await multidimDivision.lowLevelGet(0, 5)).getData()
    ).rejects.toThrow();
    await expect(async () =>
      (await multidimDivision.lowLevelGet(5, 0)).getData()
    ).rejects.toThrow();
  });

  it('does not accept incomplete key sets', async () => {
    await expect(() => multiDimX.lowLevelGet()).rejects.toThrow();
    await expect(() => multidimDivision.lowLevelGet()).rejects.toThrow();
  });

  it('can get a map of dimension names to keys', async () => {
    expect((await getAt(multiDimX, objectToMap({ X: 1 }))).getData()).toEqual(
      F(2)
    );
  });

  it('does not accept incomplete key maps', () => {
    expect(() => getAt(multiDimX, new Map())).toThrow();
  });

  it('can get from duplicate dimensions', async () => {
    expect(
      (await getAt(multiDimXTwice, objectToMap({ X: 0 }))).getData()
    ).toEqual(F(1, 2));
    expect(
      (await getAt(multiDimXTwice, objectToMap({ X: 2 }))).getData()
    ).toEqual(F(1, 2));
  });

  it('accepts unnamed dimensions', async () => {
    expect((await getAt(anonDimHaver, new Map([[0, 1]]))).getData()).toEqual(
      F(2)
    );
    expect(
      (
        await getAt(
          twoAnonDims,
          new Map([
            [0, 1],
            [1, 1],
          ])
        )
      ).getData()
    ).toEqual(F(102));
  });
});

describe('materializing', () => {
  it('can return an interpreter Result with getData()', async () => {
    expect(await multiDimX.materialize()).toEqual([F(1), F(2), F(3)]);
  });

  it('can return a 2D array', async () => {
    expect(await multidimDivision.materialize()).toMatchInlineSnapshot(`
Array [
  Array [
    Fraction(100),
    Fraction(50),
    Fraction(33.(3)),
  ],
  Array [
    Fraction(200),
    Fraction(100),
    Fraction(66.(6)),
  ],
  Array [
    Fraction(300),
    Fraction(150),
    Fraction(100),
  ],
]
`);
  });

  it('can materialize if 2 dims are the same', async () => {
    expect(await multiDimXTwice.materialize()).toEqual([
      F(1, 2),
      F(1, 2),
      F(1, 2),
    ]);
  });

  it('can materialize with anon indices', async () => {
    expect(await anonDimHaver.materialize()).toEqual([F(1), F(2), F(3)]);
    expect(await twoAnonDims.materialize()).toEqual([
      [F(11), F(101), F(1001)],
      [F(12), F(102), F(1002)],
      [F(13), F(103), F(1003)],
    ]);
  });
});

describe('nesting', () => {
  it('can lowLevelGet into nested hypercubes', async () => {
    const nested2 = new Hypercube(
      op((a) => a.add(100)),
      multiDimX
    );
    expect((await nested2.lowLevelGet(0)).getData()).toEqual(F(101));

    const nested3 = new Hypercube(
      op((a, b) => a.mul(100).add(b)),
      multiDimX,
      multiDimX
    );
    expect((await nested3.lowLevelGet(0, 1)).getData()).toEqual(F(102));
  });
});

describe('can be turned from, and into, Column values', () => {
  let fromCol: DimensionalValue;

  beforeAll(async () => {
    fromCol = DimensionalValue.fromValue(
      jsCol([
        [1n, 2n, 3n],
        [4n, 5n, 6n],
      ]),
      await t.column(await t.column(t.number(), 3, 'X'), 2, 'Y')
    );
  });

  it('can be created from a column', () => {
    expect(fromCol.materialize()).toEqual([
      [F(1), F(2), F(3)],
      [F(4), F(5), F(6)],
    ]);

    expect(uniqDimensions(fromCol.dimensions)).toEqual([
      { dimensionId: 'Y', dimensionLength: 2 },
      { dimensionId: 'X', dimensionLength: 3 },
    ]);
  });

  it('can be turned back into a column', async () => {
    expect(await materializeToValue(fromCol)).toEqual(
      jsCol([
        [1n, 2n, 3n],
        [4n, 5n, 6n],
      ])
    );
  });

  it('can be created and re-columned if dim names are null', async () => {
    const oneD = await DimensionalValue.fromValue(
      jsCol([1n, 2n]),
      await t.column(t.number(), 2, null)
    );
    const twoD = await DimensionalValue.fromValue(
      jsCol([
        [1n, 2n],
        [2n, 3n],
      ]),
      await t.column(await t.column(t.number(), 1, null), 2, null)
    );
    expect((await materializeToValue(oneD)).getData()).toEqual([F(1), F(2)]);
    expect(oneD.dimensions).toEqual([
      {
        dimensionLength: 2,
        dimensionId: 0,
      },
    ]);

    expect(twoD.dimensions).toEqual([
      {
        dimensionLength: 2,
        dimensionId: 0,
      },
      {
        dimensionLength: 2,
        dimensionId: 1,
      },
    ]);
    expect((await materializeToValue(twoD)).getData()).toEqual([
      [F(1), F(2)],
      [F(2), F(3)],
    ]);
  });
});
