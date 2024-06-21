export const encodeString = (
  buffer: DataView,
  _offset: number,
  value: string
): number => {
  let offset = _offset;
  const enc = new TextEncoder();
  const encoded = enc.encode(value);
  buffer.setUint32(offset, encoded.length);
  offset += 4;
  // copy encoded into buffer
  new Uint8Array(buffer.buffer).set(encoded, offset);
  offset += encoded.length;

  return offset;
};
