import { Column, fromJS, Value } from '../interpreter/Value';
import { objectToMap } from '../testUtils';
import { DimensionalValue, Hypercube } from './hypercube';

/*
dimcars = [ suv, ele, cit]
years = [2010, 2011, 2012]

a = {
  suv: 1,
  ele: 2,
  cit: 3
}
b = {
  suv: 4,
  ele: 5,
  cit: 6
}
c = {
  2010: 10
  2011: 20
  2012: 30
}

hc1 = (c * (a + b)) / d
hc2 = (c * (a + b)) / d
hc1 * hc2 = hc1.concat([*, ...hc2])

----------

dims = [d1, d2]
ops =  [op1]

d1 op1 d2

HC = [v op v op v]

HC.dims: Set<Dim>
HC.get(cars, 'suv') => HCRet

--------

(HC)(dimcars = suv):
HCReturn = [years op2 5]

HCReturn.dims => Set([years])

------

HCReturn(year = 2010)

[years op2 5]
10 * 5 => 50

   
   = [a[suv] op1 b[suv]] => 1 + 5 = 5
  [5 op2 years]

---------

HC.dims = Set([
  dimcars,
  years
])

(HC)(dimcars = suv) => 



(a op1 b) => {
  suv: 1 + 4
  ele: 2 + 5
  cit: 3 + 6
}

*/

const jsCol = (items: (number | number[] | number[][])[]) =>
  fromJS(items) as Column;

const multiDimX = new Hypercube(
  new DimensionalValue(jsCol([1, 2, 3]), 'X'),
  []
);

const multiDimXTwice = new Hypercube(
  new DimensionalValue(jsCol([1, 2, 3]), 'X'),
  [
    {
      fn: (a, b) => fromJS(a.getData() / b.getData()),
      args: [new DimensionalValue(jsCol([2, 4, 6]), 'X')],
    },
  ]
);

const multidimDivision = new Hypercube(
  new DimensionalValue(jsCol([100, 200, 300]), 'X'),
  [
    {
      fn: (x, y) => fromJS(x.getData() / y.getData()),
      args: [new DimensionalValue(jsCol([1, 2, 3]), 'Y')],
    },
  ]
);

describe('get dimensions', () => {
  it('can find out what dimensions are involved and give them to ya', () => {
    expect(multiDimX.dimensions).toEqual(new Set(['X']));
    expect(multidimDivision.dimensions).toEqual(new Set(['X', 'Y']));
  });

  it('works when value has 2 of the same dimension', () => {
    expect(multiDimXTwice.dimensions).toEqual(new Set(['X']));
  });
});

describe('get', () => {
  it('can get a deep key from the MD', () => {
    expect(multiDimX._get(1).getData()).toEqual(2);
    expect(multidimDivision._get(0, 1).getData()).toEqual(50);

    expect(() => multidimDivision._get(0, 5).getData()).toThrow();
    expect(() => multidimDivision._get(5, 0).getData()).toThrow();
  });

  it('does not accept incomplete key sets', () => {
    expect(() => multiDimX._get()).toThrow();
    expect(() => multidimDivision._get()).toThrow();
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

  it('does not accept incomplete key sets', () => {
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

describe.only('operations', () => {
  it('can operate with a further one-d value', () => {
    expect(
      multiDimX
        .append(
          (a, b) => fromJS(a.getData() + b.getData()),
          [new DimensionalValue(jsCol([1, 2, 3]), 'X')]
        )
        .getData()
    ).toEqual([2, 4, 6]);
  });

  it.skip('can operate between two multi-d values', () => {
    expect(
      multiDimX
        .appendMultiD(
          (a, b) => jsCol(a.getData() + b.getData()),
          [multiDimX]
        )
        .getData()
    ).toEqual([2, 4, 6]);
  });
});
