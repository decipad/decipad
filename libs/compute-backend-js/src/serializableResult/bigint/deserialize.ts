const FULL_NIBBLE = 0x80;

export const deserializeUint8ArrayToBigInt = (
  buffer: Uint8Array,
  offset: number,
  length: number
): bigint => {
  if (buffer.length < offset) {
    throw new Error(
      'Buffer is too short to contain a valid serialized BigInt at the given offset'
    );
  }

  // Read the length (4 bytes, big-endian)

  if (buffer.length < offset + length) {
    throw new Error('Buffer length does not match the encoded length');
  }

  // Extract the BigInt bytes
  const bytes = buffer.slice(offset, offset + length);

  // Determine if the number is negative (check the most significant bit)
  const isNegative = (bytes[bytes.length - 1] & FULL_NIBBLE) !== 0;

  // Convert bytes to BigInt
  let value = 0n;
  for (let i = bytes.length - 1; i >= 0; i--) {
    value = (value << 8n) | BigInt(bytes[i]);
  }

  // Handle two's complement for negative numbers
  if (isNegative) {
    const mask = (1n << BigInt(8 * bytes.length)) - 1n;
    value = -((~value & mask) + 1n);
  }

  return value;
};
