const MAX_ARRAY_BUFFER_LENGTH = 10_000_000;

let supportsResizableArrayBuffer = true;

export const createResizableArrayBuffer = (
  size: number = 1024,
  maxLength = MAX_ARRAY_BUFFER_LENGTH
): ArrayBuffer => {
  if (size > maxLength) {
    throw new Error(
      'Could not create array buffer: size is greater than max length'
    );
  }
  if (!supportsResizableArrayBuffer) {
    try {
      return new ArrayBuffer(maxLength);
    } catch (err) {
      console.warn(
        `Error trying to create an array buffer of size of ${maxLength}`,
        err
      );
      const newLengthAttempt = Math.round(maxLength / 2);
      if (newLengthAttempt < size) {
        throw err;
      }
      return createResizableArrayBuffer(size, newLengthAttempt);
    }
  }
  try {
    return new ArrayBuffer(size, {
      maxByteLength: maxLength,
    });
  } catch (err) {
    console.warn(
      `Error trying to create an array buffer of size ${size} and maxByteLength of ${maxLength}`,
      err
    );
    const newLengthAttempt = Math.round(maxLength / 2);
    if (newLengthAttempt < size) {
      supportsResizableArrayBuffer = false;
      // restart the process, but this time just try unresizable array buffers
      return createResizableArrayBuffer(size);
    }
    return createResizableArrayBuffer(size, newLengthAttempt);
  }
};
