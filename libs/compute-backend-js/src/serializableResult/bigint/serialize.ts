const FULL_BYTE = 0xff;
const HALF_BYTE = 0b10000000; // 128

export const serializeBigIntToUint8Array = (value: bigint): Uint8Array => {
  // Convert BigInt to little-endian byte array
  const isNegative = value < 0n;
  let absValue = isNegative ? -value : value;
  let bytes: number[] = [];

  do {
    bytes.push(Number(absValue & 255n));
    absValue >>= 8n;
  } while (absValue > 0n);

  // Handle two's complement for negative numbers
  if (isNegative) {
    let carry = 1;
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = (~bytes[i] & FULL_BYTE) + carry;
      carry = bytes[i] >> 8;
      bytes[i] &= FULL_BYTE;
    }
    if (carry || (bytes[bytes.length - 1] & HALF_BYTE) === 0) {
      bytes.push(FULL_BYTE);
    }
  } else if ((bytes[bytes.length - 1] & HALF_BYTE) !== 0) {
    bytes.push(0);
  }

  // Create buffer with 4 bytes for length + bytes for the value
  const buffer = new Uint8Array(4 + bytes.length);

  // Write length
  const len = bytes.length;
  buffer[0] = len & FULL_BYTE;
  buffer[1] = (len >> 8) & FULL_BYTE;
  buffer[2] = (len >> 16) & FULL_BYTE;
  buffer[3] = (len >> 24) & FULL_BYTE;
  // Write BigInt bytes
  buffer.set(bytes, 4);

  return buffer;
};
