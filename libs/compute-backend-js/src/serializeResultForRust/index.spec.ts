import { describe, expect, it } from 'vitest';
import DeciNumber from '@decipad/number';
import {
  SerializedResult,
  deserializeResultFromRust,
  serializeResultForRust,
} from 'libs/compute-backend-js/src/serializeResultForRust';
import { OneResult } from 'libs/language-interfaces/src/Result';
import { chunk } from 'lodash';

describe('serializeResultForRust', () => {
  it('should serialize true', async () => {
    const resultTrue = await serializeResultForRust(
      {
        type: { kind: 'boolean' },
        value: true,
      },
      0
    );

    expect(resultTrue).toEqual({
      type: BigUint64Array.from([0n, 0n, 1n]),
      data: new Uint8Array([1]),
    });
  });

  it('should serialize false', async () => {
    const resultTrue = await serializeResultForRust(
      {
        type: { kind: 'boolean' },
        value: false,
      },
      0
    );

    expect(resultTrue).toEqual({
      type: BigUint64Array.from([0n, 0n, 1n]),
      data: new Uint8Array([0]),
    });
  });

  it('should serialize positive integers', async () => {
    const one = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ n: 1n, d: 1n, s: 1n, infinite: false }),
      },
      0
    );

    expect(one).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 1n]).buffer),
    });
  });

  it('should serialize fractions', async () => {
    const oneThird = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ n: 1n, d: 3n, s: 1 }),
      },
      0
    );

    expect(oneThird).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 3n]).buffer),
    });
  });

  it('should serialize zero', async () => {
    const zero = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ n: 0n, d: 1n, s: 1n }),
      },
      0
    );
    expect(zero).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([0n, 1n]).buffer),
    });
    const negativeZero = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ n: 0n, d: 1n, s: -1n }),
      },
      0
    );
    expect(negativeZero).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([0n, 1n]).buffer),
    });
  });

  it('should serialize negative numbers', async () => {
    const negativeOne = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ n: 1n, d: 1n, s: -1n, infinite: false }),
      },
      0
    );
    expect(negativeOne).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([-1n, 1n]).buffer),
    });
    const negativeDenominator = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ n: 1n, d: -1n, s: 1n, infinite: false }),
      },
      0
    );
    expect(negativeDenominator).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([-1n, 1n]).buffer),
    });
    const negativeBoth = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ n: 1n, d: -1n, s: -1n, infinite: false }),
      },
      0
    );
    expect(negativeBoth).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 1n]).buffer),
    });
    const negativeSign = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ n: 1n, d: 1n, s: -1n, infinite: false }),
      },
      0
    );
    expect(negativeSign).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([-1n, 1n]).buffer),
    });
  });

  it('should serialize infinity', async () => {
    const positiveInfinity = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ infinite: true }),
      },
      0
    );
    expect(positiveInfinity).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 0n]).buffer),
    });
    const negativeInfinity = await serializeResultForRust(
      {
        type: { kind: 'number' },
        value: new DeciNumber({ s: -1n, infinite: true }),
      },
      0
    );
    expect(negativeInfinity).toEqual({
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([-1n, 0n]).buffer),
    });
  });

  it('should serialize a string', async () => {
    const result = await serializeResultForRust(
      {
        type: { kind: 'string' },
        value: 'Hello, world!',
      },
      0
    );

    expect(result).toEqual({
      type: new BigUint64Array([3n, 0n, 13n]),
      data: new TextEncoder().encode('Hello, world!'),
    });
  });

  it('should serialize a column of bools', async () => {
    const column = await serializeResultForRust(
      {
        type: {
          kind: 'column',
          indexedBy: 'number',
          cellType: { kind: 'boolean' },
        },
        value: async function* () {
          yield true;
          yield false;
          yield true;
        },
      },
      0
    );

    expect(column).toEqual({
      type: new BigUint64Array([
        ...[4n, 0n, 3n], // column
        ...[0n | (1n << 63n), 3n, 1n], // booleans
      ]),
      data: new Uint8Array([1, 0, 1]),
    });
  });

  it.only('should serialize a column of strings', async () => {
    const column = await serializeResultForRust(
      {
        type: {
          kind: 'column',
          indexedBy: 'number',
          cellType: { kind: 'string' },
        },
        value: async function* () {
          yield 'Hello';
          yield 'there';
          yield 'world';
          yield '!';
        },
      },
      0
    );

    expect(column).toEqual({
      type: new BigUint64Array([
        ...[4n, 1n, 4n], // column
        ...[3n, 0n, 5n], // Hello
        ...[3n, 5n, 5n], // there
        ...[3n, 10n, 5n], // world
        ...[3n, 15n, 1n], // !
      ]),
      data: new TextEncoder().encode('Hellothereworld!'),
    });
  });

  it('should serialize a column of columns of bools', async () => {
    const column = await serializeResultForRust(
      {
        type: {
          kind: 'column',
          indexedBy: 'number',
          cellType: {
            kind: 'column',
            indexedBy: 'number',
            cellType: { kind: 'boolean' },
          },
        },
        value: async function* () {
          yield async function* () {
            yield true;
            yield false;
          };
          yield async function* () {
            yield false;
            yield true;
          };
        },
      },
      0
    );

    expect(column).toEqual({
      type: new BigUint64Array([
        ...[4n, 0n, 4n], // column
        ...[4n | (1n << 63n), 2n, 2n], // 2 x columns, length 2
        ...[0n | (1n << 63n), 2n, 1n], // 2 x booleans, length 1
      ]),
      data: new Uint8Array([1, 0, 0, 1]),
    });
  });

  it.only('should serialize a column of columns of strings', async () => {
    const column = await serializeResultForRust(
      {
        type: {
          kind: 'column',
          indexedBy: 'number',
          cellType: {
            kind: 'column',
            indexedBy: 'number',
            cellType: { kind: 'string' },
          },
        },
        value: async function* () {
          yield async function* () {
            yield 'Hello';
            yield 'World!';
          };
          yield async function* () {
            yield 'Deci';
            yield 'Pad';
          };
        },
      },
      0
    );

    expect(chunk(Array.from(column.type), 3)).toEqual([
      [4n, 1n, 2n], // outer column
      [4n, 3n, 2n], // first inner column
      [4n, 5n, 2n], // second inner column
      [3n, 0n, 5n], // Hello
      [3n, 5n, 6n], // World!
      [3n, 11n, 4n], // Deci
      [3n, 15n, 3n], // Pad
    ]);
    expect(column.data).toEqual(new TextEncoder().encode('HelloWorld!DeciPad'));
  });

  // TODO test 3-dimensional strings
});

describe('deserializeResultFromRust', () => {
  it('should deserialize boolean true', () => {
    const serializedTrue = {
      type: BigUint64Array.from([0n, 0n, 1n]),
      data: new Uint8Array([1]),
    };

    const result = deserializeResultFromRust(serializedTrue);
    expect(result).toEqual({
      type: { kind: 'boolean' },
      value: true,
    });
  });

  it('should deserialize boolean false', () => {
    const serializedFalse = {
      type: BigUint64Array.from([0n, 0n, 1n]),
      data: new Uint8Array([0]),
    };

    const result = deserializeResultFromRust(serializedFalse);
    expect(result).toEqual({
      type: { kind: 'boolean' },
      value: false,
    });
  });

  it('should deserialize positive fractions', () => {
    const serializedOneThird = {
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 3n]).buffer),
    };

    const result = deserializeResultFromRust(serializedOneThird);
    expect(result).toMatchInlineSnapshot(`
      {
        "type": {
          "kind": "number",
        },
        "value": DeciNumber {
          "d": 3n,
          "infinite": false,
          "n": 1n,
          "s": 1n,
        },
      }
    `);
  });

  it('should deserialize negative fractions', () => {
    const serializedNegativeOneHalf = {
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([-1n, 2n]).buffer),
    };

    const result = deserializeResultFromRust(serializedNegativeOneHalf);
    expect(result).toMatchInlineSnapshot(`
      {
        "type": {
          "kind": "number",
        },
        "value": DeciNumber {
          "d": 2n,
          "infinite": false,
          "n": 1n,
          "s": -1n,
        },
      }
    `);
  });

  it('should deserialize infinity', () => {
    const serializedInfinity = {
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 0n]).buffer),
    };

    const result = deserializeResultFromRust(serializedInfinity);
    expect(result).toEqual({
      type: { kind: 'number' },
      value: new DeciNumber({ infinite: true }),
    });
  });

  it('should deserialize negative infinity', () => {
    const serializedNegativeInfinity = {
      type: new BigUint64Array([1n, 0n, 16n]),
      data: new Uint8Array(new BigInt64Array([-1n, 0n]).buffer),
    };

    const result = deserializeResultFromRust(serializedNegativeInfinity);
    expect(result).toEqual({
      type: { kind: 'number' },
      value: new DeciNumber({ s: -1n, infinite: true }),
    });
  });

  it('should deserialize a string', () => {
    const serializedString = {
      type: new BigUint64Array([3n, 0n, 13n]),
      data: new TextEncoder().encode('Hello, world!'),
    };

    const result = deserializeResultFromRust(serializedString);
    expect(result).toEqual({
      type: { kind: 'string' },
      value: 'Hello, world!',
    });
  });

  function createSerializedResult(
    type: bigint[],
    data: number[]
  ): SerializedResult {
    return {
      type: new BigUint64Array(type),
      data: new Uint8Array(data),
    };
  }

  it('should deserialize uncompressed column of booleans', async () => {
    const serialized = createSerializedResult(
      [
        ...[4n, 1n, 4n], // column
        ...[0n, 0n, 1n], // boolean
        ...[0n, 1n, 1n], // boolean
        ...[0n, 2n, 1n], // boolean
        ...[0n, 3n, 1n], // boolean
      ],
      [1, 0, 1, 0]
    );

    const result = deserializeResultFromRust(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toEqual([true, false, true, false]);
  });

  it('should deserialize uncompressed column of fractions', async () => {
    const serialized: SerializedResult = {
      type: new BigUint64Array([
        ...[4n, 1n, 3n],
        ...[1n, 0n, 16n],
        ...[1n, 16n, 16n],
        ...[1n, 32n, 16n],
      ]),
      data: new Uint8Array(new BigInt64Array([1n, 2n, 3n, 4n, 5n, 6n]).buffer),
    };

    const result = deserializeResultFromRust(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toMatchInlineSnapshot(`
      [
        DeciNumber {
          "d": 2n,
          "infinite": false,
          "n": 1n,
          "s": 1n,
        },
        DeciNumber {
          "d": 4n,
          "infinite": false,
          "n": 3n,
          "s": 1n,
        },
        DeciNumber {
          "d": 6n,
          "infinite": false,
          "n": 5n,
          "s": 1n,
        },
      ]
    `);
  });

  it('should deserialize uncompressed column of strings', async () => {
    const serialized = createSerializedResult(
      [...[4n, 1n, 3n], ...[3n, 0n, 5n], ...[3n, 5n, 5n], ...[3n, 10n, 4n]],
      [72, 101, 108, 108, 111, 87, 111, 114, 108, 100, 84, 101, 115, 116]
    );

    const result = deserializeResultFromRust(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toEqual(['Hello', 'World', 'Test']);
  });

  it('should deserialize compressed column of booleans', async () => {
    const serialized = createSerializedResult(
      [4n, 0n, 3n, 9223372036854775808n, 3n, 1n],
      [1, 0, 1]
    );

    const result = deserializeResultFromRust(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toEqual([true, false, true]);
  });

  it('should deserialize compressed column of fractions', async () => {
    const serialized: SerializedResult = {
      type: new BigUint64Array([4n, 0n, 48n, 9223372036854775809n, 3n, 16n]),
      data: new Uint8Array(new BigInt64Array([1n, 2n, 3n, 4n, 5n, 6n]).buffer),
    };

    const result = deserializeResultFromRust(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toMatchInlineSnapshot(`
      [
        DeciNumber {
          "d": 2n,
          "infinite": false,
          "n": 1n,
          "s": 1n,
        },
        DeciNumber {
          "d": 4n,
          "infinite": false,
          "n": 3n,
          "s": 1n,
        },
        DeciNumber {
          "d": 6n,
          "infinite": false,
          "n": 5n,
          "s": 1n,
        },
      ]
    `);
  });

  it('should deserialize nested columns (uncompressed)', async () => {
    const serialized = createSerializedResult(
      [
        ...[4n, 1n, 2n], // col
        ...[4n, 3n, 2n], // subcol
        ...[4n, 5n, 2n], // subcol
        ...[0n, 0n, 1n], // bool
        ...[0n, 1n, 1n], // bool
        ...[0n, 2n, 1n], // bool
        ...[0n, 3n, 1n], // bool
      ],
      [1, 0, 0, 1]
    );

    const result = deserializeResultFromRust(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toHaveLength(2);
    expect(values[0]).toBeInstanceOf(Function); // AsyncGenerator
    expect(values[1]).toBeInstanceOf(Function); // AsyncGenerator

    const subColumn1 = values[0] as () => AsyncGenerator<OneResult>;
    const subColumn2 = values[1] as () => AsyncGenerator<OneResult>;

    const subValues1 = [];
    for await (const value of subColumn1()) {
      subValues1.push(value);
    }
    expect(subValues1).toEqual([true, false]);

    const subValues2 = [];
    for await (const value of subColumn2()) {
      subValues2.push(value);
    }
    expect(subValues2).toEqual([false, true]);
  });

  it('should deserialize nested columns (compressed)', async () => {
    const serialized = createSerializedResult(
      [4n, 0n, 4n, 9223372036854775812n, 2n, 2n, 9223372036854775808n, 2n, 1n],
      [1, 0, 0, 1]
    );

    const result = deserializeResultFromRust(serialized);
    expect(result.type.kind).toBe('column');

    const columnData = result.value as () => AsyncGenerator<OneResult>;
    const values = [];
    for await (const value of columnData()) {
      values.push(value);
    }

    expect(values).toHaveLength(2);
    expect(values[0]).toBeInstanceOf(Function); // AsyncGenerator
    expect(values[1]).toBeInstanceOf(Function); // AsyncGenerator

    const subColumn1 = values[0] as () => AsyncGenerator<OneResult>;
    const subColumn2 = values[1] as () => AsyncGenerator<OneResult>;

    const subValues1 = [];
    for await (const value of subColumn1()) {
      subValues1.push(value);
    }
    expect(subValues1).toEqual([true, false]);

    const subValues2 = [];
    for await (const value of subColumn2()) {
      subValues2.push(value);
    }
    expect(subValues2).toEqual([false, true]);
  });
});
