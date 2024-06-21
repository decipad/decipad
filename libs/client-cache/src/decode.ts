import { decodeString } from '@decipad/remote-computer-codec';
import { VALUE_TYPE_ARRAY_BUFFER, VALUE_TYPE_JSON } from './constants';

export const decodeFromBuffer = async <T extends object>(
  dataView: DataView,
  _offset = 0
): Promise<T> => {
  let offset = _offset;
  const keyCount = dataView.getUint16(0);
  const entries: Record<string, unknown> = {};
  offset += 2;
  for (let keyIndex = 0; keyIndex < keyCount; keyIndex += 1) {
    const [key, newOffset] = decodeString(dataView, offset);
    offset = newOffset;
    const valueType = dataView.getUint8(offset);
    offset += 1;
    let value: unknown | undefined;
    switch (valueType) {
      case VALUE_TYPE_ARRAY_BUFFER: {
        const length = dataView.getUint32(offset);
        value = dataView.buffer.slice(offset, offset + length);
        break;
      }
      case VALUE_TYPE_JSON: {
        const [resultString, newOffset2] = decodeString(dataView, offset);
        offset = newOffset2;
        value = JSON.parse(resultString);
        break;
      }
      default: {
        throw new TypeError(`Unknown value type ${valueType}`);
      }
    }
    if (value != null) {
      entries[key] = value;
    }
  }
  return entries as T;
};
