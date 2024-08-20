import { describe, expect, it } from 'vitest';

import { serializeBigIntToUint8Array } from './serialize';
import { deserializeUint8ArrayToBigInt } from './deserialize';

describe('serializes and deserializes bigints', () => {
  it('serializes and deserializes 11', () => {
    const uint8Array = serializeBigIntToUint8Array(11n);
    const deserialized = deserializeUint8ArrayToBigInt(
      uint8Array,
      4,
      uint8Array.length - 4
    );
    expect(deserialized).toEqual(11n);
  });

  it('serializes and deserializes 128', () => {
    const uint8Array = serializeBigIntToUint8Array(128n);
    console.log('uint8Array', uint8Array);
    const deserialized = deserializeUint8ArrayToBigInt(
      uint8Array,
      4,
      uint8Array.length - 4
    );
    expect(deserialized).toEqual(128n);
  });
});
