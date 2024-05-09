import DeciNumber, { N } from '@decipad/number';
import { decodeBigInt } from './decodeBigInt';

export const decodeNumber = (
  buffer: DataView,
  _offset: number
): [DeciNumber, number] => {
  let offset = _offset;
  const isInfinite = buffer.getUint8(offset) === 1;
  offset += 1;
  if (isInfinite) {
    const s = buffer.getUint8(offset);
    offset += 1;
    return [DeciNumber.infinite(s as -1 | 1), offset];
  }
  let n: bigint;
  let d: bigint;
  // eslint-disable-next-line prefer-const
  [n, offset] = decodeBigInt(buffer, offset);
  // eslint-disable-next-line prefer-const
  [d, offset] = decodeBigInt(buffer, offset);
  return [N(n, d), offset];
};
