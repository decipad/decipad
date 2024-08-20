import { describe, expect, it } from 'vitest';

import { serializeBigIntToUint8Array } from './serialize';
import { deserializeUint8ArrayToBigInt } from './deserialize';

describe('serializes and deserializes bigints', () => {
  it('serializes and deserializes 11', () => {
    const bigint = 11n;
    const uint8Array = serializeBigIntToUint8Array(bigint);
    const deserialized = deserializeUint8ArrayToBigInt(
      uint8Array,
      4,
      uint8Array.length - 4
    );
    expect(deserialized).toEqual(bigint);
  });

  it('serializes and deserializes 128', () => {
    const bigint = 128n;
    const uint8Array = serializeBigIntToUint8Array(bigint);
    const deserialized = deserializeUint8ArrayToBigInt(
      uint8Array,
      4,
      uint8Array.length - 4
    );
    expect(deserialized).toEqual(bigint);
  });

  it('serializes and deserializes negative number', () => {
    const bigint = -11n;
    const uint8Array = serializeBigIntToUint8Array(bigint);
    const deserialized = deserializeUint8ArrayToBigInt(
      uint8Array,
      4,
      uint8Array.length - 4
    );
    expect(deserialized).toEqual(bigint);
  });

  it('serializes and deserializes quite big number', () => {
    const bigint = 1234567890123456789012345678901234567890n;
    const uint8Array = serializeBigIntToUint8Array(bigint);
    const deserialized = deserializeUint8ArrayToBigInt(
      uint8Array,
      4,
      uint8Array.length - 4
    );
    expect(deserialized).toEqual(bigint);
  });

  it('serializes and deserializes quite big negative number', () => {
    const bigint = -1234567890123456789012345678901234567890n;
    const uint8Array = serializeBigIntToUint8Array(bigint);
    const deserialized = deserializeUint8ArrayToBigInt(
      uint8Array,
      4,
      uint8Array.length - 4
    );
    expect(deserialized).toEqual(bigint);
  });
});
