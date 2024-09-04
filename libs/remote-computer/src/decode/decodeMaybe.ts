import { SuperArrayBuffer } from '@decipad/super-buffer';
import type { PromiseOrType } from '@decipad/utils';

export type DecodeDefinitely<TValue> = (
  buffer: SuperArrayBuffer,
  offset: number
) => PromiseOrType<TValue>;

export const decodeMaybe = <TValue>(
  buffer: SuperArrayBuffer,
  offset: number,
  decode: DecodeDefinitely<TValue>
) => {
  const isDefined = buffer.getUint8(offset);
  if (isDefined === 0) {
    return undefined;
  }
  return decode(buffer, offset + 1);
};
