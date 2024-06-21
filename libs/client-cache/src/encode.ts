import isArrayBuffer from 'lodash/isArrayBuffer';
import { encodeString } from '@decipad/remote-computer-codec';
import stringify from 'json-stringify-safe';
import { ARRAY_BUFFER, JSON } from './constants';
import { EncodeToBufferOptions } from './types';

export const encodingToBuffer = (options: EncodeToBufferOptions) => {
  const rootValueKeys = new Set(options.rootValueKeys);
  const innerEncodeToBuffer = async (
    value: object,
    buffer: ArrayBuffer,
    dataView: DataView,
    _offset = 0,
    prefix = ''
  ): Promise<number> => {
    let offset = _offset;
    for (const [key, keyValue] of Object.entries(value)) {
      const composedKey = prefix ? `${prefix}.${key}` : key;
      offset = encodeString(dataView, offset, composedKey);
      if (isArrayBuffer(keyValue)) {
        dataView.setUint8(offset, ARRAY_BUFFER);
        offset += 1;
        dataView.setUint32(offset, keyValue.byteLength);
        offset += 4;
        new Uint8Array(buffer).set(new Uint8Array(keyValue), offset);
        offset += keyValue.byteLength;
      } else if (rootValueKeys.has(composedKey)) {
        const encodedValue = stringify(keyValue);
        dataView.setUint8(offset, JSON);
        offset += 1;
        offset = encodeString(dataView, offset, encodedValue);
      } else if (options.rootValueKeys.some((k) => k.startsWith(composedKey))) {
        if (keyValue != null && typeof keyValue === 'object') {
          // eslint-disable-next-line no-await-in-loop
          offset = await innerEncodeToBuffer(
            keyValue,
            buffer,
            dataView,
            offset,
            composedKey
          );
        }
      }
    }
    return offset;
  };

  return innerEncodeToBuffer;
};
