export const decodeString = (
  buffer: DataView,
  _offset: number
): [string, number] => {
  let offset = _offset;
  const length = buffer.getUint8(offset);
  offset += 1;
  const bytes = new Uint8Array(buffer.buffer, offset, length);
  offset += length;
  const decoder = new TextDecoder();
  const result = decoder.decode(bytes);
  return [result, offset];
};
