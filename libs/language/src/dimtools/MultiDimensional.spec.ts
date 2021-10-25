import { OneDimensional, MultiDimensional } from './MultiDimensional';

const hiMD = MultiDimensional.fromScalar('Hi');
const numbers: OneDimensional = { indexId: 'numbers', values: ['1', '2', '3'] };
const numbersMD = MultiDimensional.from1D(numbers);
const letters: OneDimensional = { indexId: 'letters', values: ['A', 'B', 'C'] };
const lettersMD = MultiDimensional.from1D(letters);

const letters2D = MultiDimensional.fromND(
  [
    { indexName: 'Y', indexLength: 3 },
    { indexName: 'X', indexLength: 2 },
  ],
  ['Aa', 'Ab', 'Ba', 'Bb', 'Ca', 'Cb']
);

it('can hold one dimension', () => {
  expect(MultiDimensional.from1D(numbers).materializeAll()).toEqual([
    '1',
    '2',
    '3',
  ]);
});

it('can hold a ND array', () => {
  expect(
    MultiDimensional.fromND(
      [
        { indexName: 'Chapter', indexLength: 1 },
        { indexName: 'Heading', indexLength: 2 },
        { indexName: 'Paragraph', indexLength: 3 },
      ],

      ['1. A. a)', '1. A. b)', '1. A. c)', '1. B. a)', '1. B. b)', '1. B. c)']
    ).materializeAll()
  ).toMatchInlineSnapshot(`
    Array [
      Array [
        Array [
          "1. A. a)",
          "1. A. b)",
          "1. A. c)",
        ],
        Array [
          "1. B. a)",
          "1. B. b)",
          "1. B. c)",
        ],
      ],
    ]
  `);
});

it('can hold a ND array, passed in nested-ly', () => {
  expect(
    MultiDimensional.fromNested(
      [
        { indexName: 'Chapter', indexLength: 1 },
        { indexName: 'Heading', indexLength: 2 },
        { indexName: 'Paragraph', indexLength: 3 },
      ],

      [
        [
          ['1. A. a)', '1. A. b)', '1. A. c)'],
          ['1. B. a)', '1. B. b)', '1. B. c)'],
        ],
      ]
    ).materializeAll()
  ).toMatchInlineSnapshot(`
    Array [
      Array [
        Array [
          "1. A. a)",
          "1. A. b)",
          "1. A. c)",
        ],
        Array [
          "1. B. a)",
          "1. B. b)",
          "1. B. c)",
        ],
      ],
    ]
  `);
});

describe('can represent an operation', () => {
  const add = (a: string, b: string) => {
    expect(typeof a).toEqual('string');
    expect(typeof b).toEqual('string');
    if (typeof a !== 'string') throw new Error('not string');
    if (typeof b !== 'string') throw new Error('not string');
    return a + b;
  };
  const exclaim = (boringStr: string) => {
    if (typeof boringStr !== 'string') throw new Error('not string');
    return `${boringStr}!`;
  };

  it('unary operation', () => {
    const unaryOp = MultiDimensional.fromCall(exclaim, hiMD);
    expect(unaryOp.materializeAll()).toMatchInlineSnapshot(`"Hi!"`);
    expect(unaryOp.dimensions).toMatchInlineSnapshot(`Array []`);
  });

  it('unary operation on 1D column', () => {
    const unaryOpOn1D = MultiDimensional.fromCall(exclaim, lettersMD);
    expect(unaryOpOn1D.materializeAll()).toMatchInlineSnapshot(`
      Array [
        "A!",
        "B!",
        "C!",
      ]
    `);
    expect(unaryOpOn1D.dimensions).toMatchInlineSnapshot(`
      Array [
        Object {
          "indexLength": 3,
          "indexName": "letters",
        },
      ]
    `);
  });

  it('can be an operation between two MDs of the same dimension', () => {
    const twoDeeProduct = MultiDimensional.fromCall2(add, lettersMD, lettersMD);

    expect(twoDeeProduct.materializeAll()).toMatchInlineSnapshot(`
      Array [
        "AA",
        "BB",
        "CC",
      ]
    `);

    expect(twoDeeProduct.dimensions).toMatchInlineSnapshot(`
      Array [
        Object {
          "indexLength": 3,
          "indexName": "letters",
        },
      ]
    `);
  });

  it('can be an operation between two MDs', () => {
    const twoDeeProduct = MultiDimensional.fromCall2(add, numbersMD, lettersMD);

    expect(twoDeeProduct.materializeAll()).toMatchInlineSnapshot(`
      Array [
        Array [
          "1A",
          "1B",
          "1C",
        ],
        Array [
          "2A",
          "2B",
          "2C",
        ],
        Array [
          "3A",
          "3B",
          "3C",
        ],
      ]
    `);

    expect(twoDeeProduct.dimensions).toMatchInlineSnapshot(`
      Array [
        Object {
          "indexLength": 3,
          "indexName": "numbers",
        },
        Object {
          "indexLength": 3,
          "indexName": "letters",
        },
      ]
    `);
  });

  it('and one of the MDs can be lower-dimensional', () => {
    const mixedWith1D = MultiDimensional.fromCall2(add, numbersMD, hiMD);
    expect(mixedWith1D.materializeAll()).toMatchInlineSnapshot(`
      Array [
        "1Hi",
        "2Hi",
        "3Hi",
      ]
    `);

    expect(mixedWith1D.dimensions).toMatchInlineSnapshot(`
      Array [
        Object {
          "indexLength": 3,
          "indexName": "numbers",
        },
      ]
    `);

    const mixedWith1DRev = MultiDimensional.fromCall2(add, hiMD, numbersMD);
    expect(mixedWith1DRev.materializeAll()).toMatchInlineSnapshot(`
      Array [
        "Hi1",
        "Hi2",
        "Hi3",
      ]
    `);

    expect(mixedWith1DRev.dimensions).toMatchInlineSnapshot(`
      Array [
        Object {
          "indexLength": 3,
          "indexName": "numbers",
        },
      ]
    `);
  });

  it('can also operate with a 2D array', () => {
    const numbersX = MultiDimensional.from1D({
      indexId: 'X',
      values: [' -> 1', ' -> 2'],
    });
    const numbersY = MultiDimensional.from1D({
      indexId: 'Y',
      values: [' -> 1', ' -> 2', ' -> 3'],
    });

    const added2D = MultiDimensional.fromCall2(add, letters2D, numbersX);
    expect(added2D.materializeAll()).toMatchInlineSnapshot(`
      Array [
        Array [
          "Aa -> 1",
          "Ab -> 2",
        ],
        Array [
          "Ba -> 1",
          "Bb -> 2",
        ],
        Array [
          "Ca -> 1",
          "Cb -> 2",
        ],
      ]
    `);

    return;

    const added2DOverY = MultiDimensional.fromCall2(add, letters2D, numbersY);
    expect(added2DOverY.materializeAll()).toMatchInlineSnapshot(`
      Array [
        Array [
          "Aa -> 1",
          "Ab -> 1",
        ],
        Array [
          "Ba -> 2",
          "Bb -> 2",
        ],
        Array [
          "Ca -> 3",
          "Cb -> 3",
        ],
      ]
    `);
  });
});
