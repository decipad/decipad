const MAX_ARRAY_BUFFER_LENGTH = 1_000_000_000;

export const createResizableArrayBuffer = (size: number = 1024) =>
  new ArrayBuffer(size, {
    maxByteLength: MAX_ARRAY_BUFFER_LENGTH,
  });
