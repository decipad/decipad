import { all } from '@decipad/generator-utils';
import {
  SerializedColumn,
  type SerializedColumnDecoder,
} from './SerializedColumn';
import { getResultGenerator } from '../utils/getResultGenerator';

describe('SerializedColumn', () => {
  const decoder: SerializedColumnDecoder<bigint> = (buffer) => [
    buffer.getBigInt64(0),
    8,
  ];

  it('decodes on generator from .getData()', async () => {
    const count = 100;
    const underlyingBuffer = new ArrayBuffer(8 * count);
    const buffer = new DataView(underlyingBuffer);
    for (let i = 0; i < count; i++) {
      buffer.setBigInt64(i * 8, BigInt(i));
    }
    const column = new SerializedColumn(
      { kind: 'number' },
      decoder,
      underlyingBuffer,
      []
    );

    const values = await all(getResultGenerator(await column.getData())());
    for (let i = 0; i < count; i++) {
      expect(values[i]).toBe(BigInt(i));
    }
  });

  it('decodes on partial generator from .getData()', async () => {
    const count = 100;
    const underlyingBuffer = new ArrayBuffer(8 * count);
    const buffer = new DataView(underlyingBuffer);
    for (let i = 0; i < count; i++) {
      buffer.setBigInt64(i * 8, BigInt(i));
    }
    const column = new SerializedColumn(
      { kind: 'number' },
      decoder,
      underlyingBuffer,
      []
    );

    const values = await all(
      getResultGenerator(await column.getData())(50, 61)
    );
    expect(values).toEqual(
      Array.from({ length: 11 }, (_, i) => BigInt(i + 50))
    );
  });
});
