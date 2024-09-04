// eslint-disable-next-line no-restricted-imports
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const decodeString = (
  buffer: SuperArrayBuffer,
  _offset: number
): [string, number] => {
  let offset = _offset;
  const length = buffer.getUint32(offset);
  offset += 4;
  const bytes = buffer.slice(offset, offset + length).toUint8Array();
  offset += length;
  const decoder = new TextDecoder();
  const result = decoder.decode(bytes);
  return [result, offset];
};
