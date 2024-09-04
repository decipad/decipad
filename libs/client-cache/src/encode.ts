import isArrayBuffer from 'lodash/isArrayBuffer';
import stringify from 'json-stringify-safe';
import { encodeString } from '@decipad/remote-computer-codec';
// eslint-disable-next-line no-restricted-imports
import {
  VALUE_TYPE_ARRAY,
  VALUE_TYPE_ARRAY_BUFFER,
  VALUE_TYPE_JSON,
} from './constants';
import { EncodeToBufferOptions } from './types';
import { debug } from './debug';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const encodingToBuffer = (options: EncodeToBufferOptions) => {
  const rootValueKeys = new Set(options.rootValueKeys);
  const innerEncodeToBuffer = async (
    value: object,
    buffer: SuperArrayBuffer,
    _offset = 0,
    _keyCount = 0,
    prefix = ''
  ): Promise<[number, number]> => {
    let offset = _offset;
    let keyCount = _keyCount;
    for (const [key, keyValue] of Object.entries(value)) {
      const composedKey = prefix ? `${prefix}.${key}` : key;
      if (!options.rootValueKeys.some((k) => k.startsWith(composedKey))) {
        continue;
      }
      if (isArrayBuffer(keyValue) || keyValue instanceof SuperArrayBuffer) {
        keyCount += 1;
        offset = encodeString(buffer, offset, composedKey);
        buffer.setUint8(offset, VALUE_TYPE_ARRAY_BUFFER);
        offset += 1;
        buffer.setUint32(offset, keyValue.byteLength);
        offset += 4;
        buffer.resize(offset + keyValue.byteLength);
        buffer.copyFrom(new SuperArrayBuffer([keyValue]), offset);
        offset += keyValue.byteLength;
      } else if (rootValueKeys.has(composedKey)) {
        keyCount += 1;
        offset = encodeString(buffer, offset, composedKey);
        if (Array.isArray(keyValue)) {
          buffer.setUint8(offset, VALUE_TYPE_ARRAY);
          offset += 1;
          buffer.setUint32(offset, keyValue.length);
          offset += 4;
          for (const item of keyValue) {
            if (isArrayBuffer(item)) {
              buffer.setUint8(offset, VALUE_TYPE_ARRAY_BUFFER);
              offset += 1;
              buffer.setUint32(offset, item.byteLength);
              offset += 4;
              buffer.resize(offset + item.byteLength);
              buffer.copyFrom(new SuperArrayBuffer([item]), offset);
              offset += item.byteLength;
            } else {
              buffer.setUint8(offset, VALUE_TYPE_JSON);
              offset += 1;
              const encodedValue = stringify(item);
              offset = encodeString(buffer, offset, encodedValue);
            }
          }
        } else {
          buffer.setUint8(offset, VALUE_TYPE_JSON);
          offset += 1;
          const encodedValue = stringify(keyValue);
          offset = encodeString(buffer, offset, encodedValue);
        }
      } else if (keyValue != null && typeof keyValue === 'object') {
        // eslint-disable-next-line no-await-in-loop
        const [newOffset, newKeyCount] = await innerEncodeToBuffer(
          keyValue,
          buffer,
          offset,
          keyCount,
          composedKey
        );
        offset = newOffset;
        keyCount = newKeyCount;
      }
    }
    return [offset, keyCount];
  };

  return async (
    value: object,
    buffer: SuperArrayBuffer,
    dataView: SuperArrayBuffer,
    initialOffset = 0
  ) => {
    let offset = initialOffset;
    offset += 2; // Skip the length
    const [length, keyCount] = await innerEncodeToBuffer(value, buffer, offset);
    debug('encode: key count', keyCount);
    dataView.setUint16(initialOffset, keyCount);
    return length;
  };
};
