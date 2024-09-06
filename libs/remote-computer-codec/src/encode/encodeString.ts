import { SuperArrayBuffer } from '@decipad/super-buffer';

export const encodeString = (
  buffer: SuperArrayBuffer,
  _offset: number,
  value: string
): number => {
  let offset = _offset;
  const enc = new TextEncoder();
  const encoded = enc.encode(value);
  buffer.setUint32(offset, encoded.length);
  offset += 4;
  buffer.copyFrom(new SuperArrayBuffer([encoded.buffer]), offset);
  offset += encoded.length;
  return offset;
};
