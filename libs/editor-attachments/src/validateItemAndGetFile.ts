const acceptableFileTypes = ['text/csv', 'application/json'];
const maxFileSizeBytes = 1_000_000;

export const validateItemAndGetFile = (item: DataTransferItem): File => {
  const file = item.getAsFile();
  if (!file) {
    console.warn('Expected item to be a file but received item', item);
    throw new Error('Received an item that is not a file');
  }

  if (!acceptableFileTypes.includes(file.type)) {
    console.warn(
      'Expected one of types',
      acceptableFileTypes,
      'but received file',
      file,
      'with type',
      file.type
    );
    throw new Error(`Cannot import file of type ${file.type}`);
  }

  if (file.size > maxFileSizeBytes) {
    console.warn(
      'Expected only files smaller than',
      maxFileSizeBytes,
      'bytes but received file',
      file,
      'with size',
      file.size
    );
    throw new Error(
      `File too big (${file.size} bytes). Will only accept files smaller than ${maxFileSizeBytes} bytes.`
    );
  }

  return file;
};
