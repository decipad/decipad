/* eslint-disable no-bitwise */
const FULL_BYTE = 0xff;
const FULL_NIBBLE = 0x80;

export const encodeBigInt = (
  buffer: DataView,
  originalOffset: number,
  value: bigint
): number => {
  const isNegative = value < 0n;
  let absValue = isNegative ? -value : value;

  let offset = originalOffset + 4;
  do {
    buffer.setUint8(originalOffset, Number(absValue & 255n));
    absValue >>= 8n;
    offset += 1;
  } while (absValue > 0n);

  if (isNegative) {
    let carry = 1;
    for (let i = originalOffset; i < offset; i++) {
      buffer.setUint8(i, (~buffer.getUint8(i) & FULL_BYTE) + carry);
      carry = buffer.getUint8(i) >> 8;
      buffer.setUint8(i, buffer.getUint8(i) & FULL_BYTE);
    }
    if (carry || (buffer.getUint8(offset - 1) & FULL_NIBBLE) !== 0) {
      buffer.setUint8(offset, FULL_BYTE);
    }
  } else if ((buffer.getUint8(offset - 1) & FULL_NIBBLE) !== 0) {
    buffer.setUint8(offset, 0);
  }

  const bigIntLength = offset - originalOffset - 4;
  // Write length (4 bytes, big-endian)
  buffer.setUint8(originalOffset, bigIntLength & FULL_BYTE);
  buffer.setUint8(originalOffset + 1, (bigIntLength >> 8) & FULL_BYTE);
  buffer.setUint8(originalOffset + 2, (bigIntLength >> 16) & FULL_BYTE);
  buffer.setUint8(originalOffset + 3, (bigIntLength >> 24) & FULL_BYTE);

  return offset;
};
