import type DeciNumber from '@decipad/number';
import { N } from '@decipad/number';
import { Column } from './Column';
import { Scalar } from './Scalar';
import type { WriteSerializedColumnEncoder } from './WriteSerializedColumn';
import { WriteSerializedColumn } from './WriteSerializedColumn';

describe('WriteSerializedColumn', () => {
  const encoder: WriteSerializedColumnEncoder<DeciNumber> = (buffer, value) => {
    buffer.setBigInt64(0, value.s! * value.n!);
    buffer.setBigInt64(8, value.d!);
    return 16; // 2 * 64 bits
  };

  it('can be serialized', async () => {
    const source = Column.fromValues(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => N(n)).map(Scalar.fromValue)
    );
    const column = new WriteSerializedColumn(
      { kind: 'number' },
      encoder,
      source,
      { pageSize: 1 } // purposefully small page size
    );

    const serialized = await column.serialize();
    const buffer = new DataView(serialized);

    for (let i = 0; i < 10; i++) {
      const startOffset = i * 16;
      expect(buffer.getBigInt64(startOffset)).toBe(BigInt(i + 1)); // numerator
      expect(buffer.getBigInt64(startOffset + 8)).toBe(BigInt(1)); // denominator
    }
  });
});
