import { Column, fromJS, Value, Scalar } from '../interpreter/Value';
import { objectToMap } from '../testUtils';
import { getInstanceof } from '../utils';
import { build as t } from '../type';
import { DimensionalValue, Hypercube } from './hypercube';

const jsCol = (items: (number | number[] | number[][])[]) =>
  fromJS(items) as Column;

const op =
  (simpleCallback: (...args: number[]) => number) =>
  (...args: Value[]) =>
    fromJS(
      simpleCallback(
        ...args.map((a) => getInstanceof(a, Scalar).getData() as number)
      )
    );

const multiDimX = new Hypercube(
  DimensionalValue.fromColAndDim(jsCol([1, 2, 3]), 'X'),
  []
);

const multiDimXTwice = new Hypercube(
  DimensionalValue.fromColAndDim(jsCol([1, 2, 3]), 'X'),
  [
    {
      fn: op((a, b) => a / b),
      args: [DimensionalValue.fromColAndDim(jsCol([2, 4, 6]), 'X')],
    },
  ]
);

const multidimDivision = new Hypercube(
  DimensionalValue.fromColAndDim(jsCol([100, 200, 300]), 'X'),
  [
    {
      fn: op((a, b) => a / b),
      args: [DimensionalValue.fromColAndDim(jsCol([1, 2, 3]), 'Y')],
    },
  ]
);

describe('get dimensions', () => {
  it('can find out what dimensions are involved and give them to ya', () => {
    expect(multiDimX.uniqueDimensions).toEqual([
      { dimensionLength: 3, dimensionName: 'X' },
    ]);
    expect(multidimDivision.uniqueDimensions).toEqual([
      { dimensionLength: 3, dimensionName: 'X' },
      { dimensionLength: 3, dimensionName: 'Y' },
    ]);
  });

  it('works when value has 2 of the same dimension', () => {
    expect(multiDimXTwice.uniqueDimensions).toEqual([
      { dimensionLength: 3, dimensionName: 'X' },
    ]);
  });
});

describe('get', () => {
  it('can get a deep key from the MD', () => {
    expect(multiDimX.lowLevelGet(1).getData()).toEqual(2);
    expect(multidimDivision.lowLevelGet(0, 1).getData()).toEqual(50);

    expect(() => multidimDivision.lowLevelGet(0, 5).getData()).toThrow();
    expect(() => multidimDivision.lowLevelGet(5, 0).getData()).toThrow();
  });

  it('does not accept incomplete key sets', () => {
    expect(() => multiDimX.lowLevelGet()).toThrow();
    expect(() => multidimDivision.lowLevelGet()).toThrow();
  });

  it('can get a map of dimension names to keys', () => {
    expect(
      multiDimX
        .get(
          objectToMap({
            X: 1,
          })
        )
        .getData()
    ).toEqual(2);
  });

  it('does not accept incomplete key maps', () => {
    expect(() => multiDimX.get(new Map())).toThrow();
  });

  it('can get from duplicate dimensions', () => {
    expect(
      multiDimXTwice
        .get(
          objectToMap({
            X: 0,
          })
        )
        .getData()
    ).toEqual(0.5);

    expect(
      multiDimXTwice
        .get(
          objectToMap({
            X: 2,
          })
        )
        .getData()
    ).toEqual(0.5);
  });
});

describe('materializing', () => {
  it('can return a JS array-like thing with getData()', () => {
    expect(multiDimX.getData()).toEqual([1, 2, 3]);
  });

  it('can return a 2D array thing', () => {
    expect(multidimDivision.getData()).toMatchInlineSnapshot(`
      Array [
        Array [
          100,
          50,
          33.333333333333336,
        ],
        Array [
          200,
          100,
          66.66666666666667,
        ],
        Array [
          300,
          150,
          100,
        ],
      ]
    `);
  });

  it('can materialize if 2 dims are the same', () => {
    expect(multiDimXTwice.getData()).toEqual([0.5, 0.5, 0.5]);
  });
});

describe('nesting', () => {
  it('can _get into nested hypercubes', () => {
    const nested = new Hypercube(multiDimX, []);
    expect(nested.lowLevelGet(0).getData()).toEqual(1);

    const nested2 = new Hypercube(multiDimX, [
      {
        fn: op((a) => a + 100),
        args: [],
      },
    ]);
    expect(nested2.lowLevelGet(0).getData()).toEqual(101);

    const nested3 = new Hypercube(multiDimX, [
      {
        fn: op((a, b) => a * 100 + b),
        args: [multiDimX],
      },
    ]);
    expect(nested3.lowLevelGet(0, 1).getData()).toEqual(102);
  });
});

describe('operations', () => {
  it('can operate with a further one-d value', () => {
    expect(
      multiDimX
        .append(
          op((a, b) => a + b),
          [DimensionalValue.fromColAndDim(jsCol([1, 2, 3]), 'X')]
        )
        .getData()
    ).toEqual([2, 4, 6]);
  });
});

describe('can be turned from, and into, Column values', () => {
  const fromCol = Hypercube.fromColumn(
    jsCol([
      [1, 2, 3],
      [4, 5, 6],
    ]),
    t.column(t.column(t.number(), 3, 'X'), 2, 'Y')
  );
  it('can be created from a column', () => {
    expect(fromCol.getData()).toEqual([
      [1, 2, 3],
      [4, 5, 6],
    ]);
    expect(fromCol.uniqueDimensions).toMatchInlineSnapshot(`
      Array [
        Object {
          "dimensionLength": 2,
          "dimensionName": "Y",
        },
        Object {
          "dimensionLength": 3,
          "dimensionName": "X",
        },
      ]
    `);
  });

  it('can be turned back into a column', () => {
    expect(fromCol.asColumn()).toEqual(
      jsCol([
        [1, 2, 3],
        [4, 5, 6],
      ])
    );
  });
});
