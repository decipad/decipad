const max64BitBigInt = 2n ** (64n - 1n) - 1n;

const preciselyEncodeBigint = (
  buffer: DataView,
  _offset: number,
  value: bigint
): number => {
  let offset = _offset;
  if (value > max64BitBigInt) {
    offset += preciselyEncodeBigint(buffer, offset, value - max64BitBigInt);
  }
  buffer.setBigInt64(offset, value);
  offset += 8;
  return offset;
};

export const encodeBigInt = (
  buffer: DataView,
  originalOffset: number,
  value: bigint
): number => {
  // start at offset 1 so that we can write the length before
  const offset = preciselyEncodeBigint(buffer, originalOffset + 1, value);
  const sizeInBytes = offset - originalOffset - 1;
  buffer.setUint8(originalOffset, sizeInBytes);
  return offset;
};
