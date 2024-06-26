import { describe, expect, it } from 'vitest';
import DeciNumber from '@decipad/number';
import { serializeResultForRust } from 'libs/compute-backend-js/src/serializeResultForRust';

describe('serializeResultForRust', () => {
  it('should serialize a boolean', async () => {
    const resultTrue = await serializeResultForRust({
      type: { kind: 'boolean' },
      value: true,
    });

    expect(resultTrue).toEqual({
      type_description: { type: 'boolean' },
      data: new Uint8Array([1]),
    });

    const resultFalse = await serializeResultForRust({
      type: { kind: 'boolean' },
      value: false,
    });
    expect(resultFalse).toEqual({
      type_description: { type: 'boolean' },
      data: new Uint8Array([0]),
    });
  });

  it('should serialize positive integers', async () => {
    const one = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: 1n, s: 1n, infinite: false }),
    });

    expect(one).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([1n, 1n]).buffer),
    });
  });

  it('should serialize fractions', async () => {
    const oneThird = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: 3n, s: 1 }),
    });

    expect(oneThird).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([1n, 3n]).buffer),
    });
  });

  it('should serialize zero', async () => {
    const zero = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 0n, d: 1n, s: 1n }),
    });
    expect(zero).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([0n, 1n]).buffer),
    });

    const negativeZero = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 0n, d: 1n, s: -1n }),
    });

    expect(negativeZero).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([-0n, 1n]).buffer),
    });
  });

  it('should serialize negative numbers', async () => {
    const negativeOne = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: 1n, s: -1n, infinite: false }),
    });

    expect(negativeOne).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([-1n, 1n]).buffer),
    });

    const negativeDenominator = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: -1n, s: 1n, infinite: false }),
    });

    expect(negativeDenominator).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([-1n, 1n]).buffer),
    });

    const negativeBoth = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: -1n, s: -1n, infinite: false }),
    });

    expect(negativeBoth).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([1n, 1n]).buffer),
    });

    const negativeSign = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ n: 1n, d: 1n, s: -1n, infinite: false }),
    });

    expect(negativeSign).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([-1n, 1n]).buffer),
    });
  });

  it('should serialize infinity', async () => {
    const positiveInfinity = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ infinite: true }),
    });

    expect(positiveInfinity).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([1n, 0n]).buffer),
    });

    const negativeInfinity = await serializeResultForRust({
      type: { kind: 'number' },
      value: new DeciNumber({ s: -1n, infinite: true }),
    });

    expect(negativeInfinity).toEqual({
      type_description: { type: 'fraction' },
      data: new Uint8Array(new BigInt64Array([-1n, 0n]).buffer),
    });
  });

  it('should serialize a string', async () => {
    const result = await serializeResultForRust({
      type: { kind: 'string' },
      value: 'Hello, world!',
    });

    expect(result).toEqual({
      type_description: { type: 'string' },
      data: new TextEncoder().encode('Hello, world!'),
    });
  });

  it('should serialize a column of bools', async () => {
    const column = await serializeResultForRust({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: { kind: 'boolean' },
      },
      value: async function* () {
        yield true;
        yield false;
        yield true;
        yield false;
        yield true;
        yield false;
        yield true;
        yield false;
      },
    });

    expect(column).toEqual({
      type_description: {
        type: 'column',
        length: 8,
        content_type: { type: 'boolean' },
      },
      data: new Uint8Array([1, 0, 1, 0, 1, 0, 1, 0]),
    });
  });

  it('should serialize a column of numbers', async () => {
    const column = await serializeResultForRust({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: { kind: 'number' },
      },
      value: async function* () {
        yield new DeciNumber({ infinite: true, s: -1n });
        yield new DeciNumber({ n: 2n, d: 1n, s: -1n });
        yield new DeciNumber({ n: 1n, d: 3n, s: -1n });
        yield new DeciNumber({ n: 0n, d: 1n, s: -1n });
        yield new DeciNumber({ n: 0n, d: 1n, s: 1n });
        yield new DeciNumber({ n: 1n, d: 3n, s: 1n });
        yield new DeciNumber({ n: 2n, d: 1n, s: 1n });
        yield new DeciNumber({ infinite: true });
      },
    });

    expect(column).toEqual({
      type_description: {
        type: 'column',
        length: 8,
        content_type: { type: 'fraction' },
      },
      data: new Uint8Array(
        new BigInt64Array([
          -1n,
          0n,
          -2n,
          1n,
          -1n,
          3n,
          -0n,
          1n,
          0n,
          1n,
          1n,
          3n,
          2n,
          1n,
          1n,
          0n,
        ]).buffer
      ),
    });
  });

  it('should serialize a column of strings', async () => {
    const column = await serializeResultForRust({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: { kind: 'string' },
      },
      value: async function* () {
        yield 'Hello';
        yield 'World';
        yield '!';
      },
    });

    expect(column).toEqual({
      type_description: {
        type: 'column',
        length: 3,
        content_type: { type: 'string' },
        content_lengths: [5, 5, 1],
      },
      data: new Uint8Array(new TextEncoder().encode('HelloWorld!').buffer),
    });
  });

  it('should serialize a column of columns', async () => {
    const column = await serializeResultForRust({
      type: {
        kind: 'column',
        indexedBy: 'number',
        cellType: {
          kind: 'column',
          indexedBy: 'number',
          cellType: { kind: 'number' },
        },
      },
      value: async function* () {
        yield async function* () {
          yield new DeciNumber({ n: 1n, d: 1n, s: 1n });
          yield new DeciNumber({ n: 1n, d: 2n, s: 1n });
          yield new DeciNumber({ n: 1n, d: 3n, s: 1n });
        };
        yield async function* () {
          yield new DeciNumber({ n: 2n, d: 1n, s: 1n });
          yield new DeciNumber({ n: 2n, d: 2n, s: 1n });
          yield new DeciNumber({ n: 2n, d: 3n, s: 1n });
        };
        yield async function* () {
          yield new DeciNumber({ n: 3n, d: 1n, s: 1n });
          yield new DeciNumber({ n: 3n, d: 2n, s: 1n });
          yield new DeciNumber({ n: 3n, d: 3n, s: 1n });
        };
      },
    });

    expect(column).toEqual({
      type_description: {
        type: 'column',
        length: 3,
        content_type: {
          type: 'column',
          length: 3,
          content_type: { type: 'fraction' },
        },
      },
      data: new Uint8Array(
        new BigInt64Array([
          1n,
          1n,
          1n,
          2n,
          1n,
          3n,
          2n,
          1n,
          1n,
          1n,
          2n,
          3n,
          3n,
          1n,
          3n,
          2n,
          1n,
          1n,
        ]).buffer
      ),
    });
  });
});
