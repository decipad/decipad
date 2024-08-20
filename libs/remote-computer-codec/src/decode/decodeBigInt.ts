/* eslint-disable no-bitwise */
const FULL_NIBBLE = 0x80;

export const decodeBigInt = (
  buffer: DataView,
  _offset: number
): [bigint, number] => {
  if (buffer.byteLength < _offset) {
    throw new Error(
      'Buffer is too short to contain a valid serialized BigInt at the given offset'
    );
  }

  // Read the length (4 bytes, little-endian)
  if (buffer.byteLength < _offset + 4) {
    throw new Error('Buffer length does not match the encoded length');
  }

  const byteLength = buffer.getUint32(_offset, true);

  const isNegative =
    (buffer.getUint8(_offset + 4 + byteLength - 1) & FULL_NIBBLE) !== 0;

  let value = 0n;
  for (let i = _offset + 4 + byteLength - 1; i >= _offset + 4; i--) {
    value = (value << 8n) | BigInt(buffer.getUint8(i));
  }

  if (isNegative) {
    const mask = (1n << BigInt(8 * byteLength)) - 1n;
    value = -(~value & mask);
  }

  return [value, _offset + byteLength + 4];
};
