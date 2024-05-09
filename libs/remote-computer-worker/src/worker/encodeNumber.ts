import type DeciNumber from '@decipad/number';
import { getDefined } from '@decipad/utils';
import { encodeBigInt } from './encodeBigInt';

export const encodeNumber = (
  buffer: DataView,
  _offset: number,
  value: DeciNumber
): number => {
  let offset = _offset;
  buffer.setUint8(offset, value.infinite ? 1 : 0);
  offset += 1;
  if (value.infinite) {
    buffer.setUint8(offset, Number(value.s ?? 0));
    offset += 1;
  } else {
    offset = encodeBigInt(
      buffer,
      offset,
      getDefined(value.s) * getDefined(value.n)
    );
    offset = encodeBigInt(buffer, offset, getDefined(value.d));
  }
  return offset;
};
