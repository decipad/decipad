// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import { encodeString } from '../encode/encodeString';
import { decodeString } from '../decode/decodeString';
import { SuperArrayBuffer } from '@decipad/super-buffer';

describe('encode and decode string', () => {
  it('encodes and decodes a string', () => {
    const string = 'Hello, world! and some emoji 🎉';
    const view = new SuperArrayBuffer(undefined, { pageSize: 2 });
    encodeString(view, 0, string);
    const [result] = decodeString(view, 0);
    expect(result).toBe(string);
  });

  it('encodes and decodes a lot of strings in the same buffer', () => {
    const strings = [
      'some string',
      'some other string',
      'now some string with emojis 🎉',
      'now some string with foreign characters éèà',
    ];
    const view = new SuperArrayBuffer(undefined, { pageSize: 2 });
    let offset = 0;
    for (const string of strings) {
      offset = encodeString(view, offset, string);
    }
    let currentOffset = 0;
    for (const string of strings) {
      const [result, newOffset] = decodeString(view, currentOffset);
      expect(result).toBe(string);
      currentOffset = newOffset;
    }
  });

  it('encodes and decodes a lot of strings in the same buffer, this time with a SharedArrayBuffer', () => {
    const strings = [
      'some string',
      'some other string',
      'now some string with emojis 🎉',
      'now some string with foreign characters éèà',
    ];
    const view = new SuperArrayBuffer(undefined, { pageSize: 2 });
    let offset = 0;
    for (const string of strings) {
      offset = encodeString(view, offset, string);
    }
    let currentOffset = 0;
    for (const string of strings) {
      const [result, newOffset] = decodeString(view, currentOffset);
      expect(result).toBe(string);
      currentOffset = newOffset;
    }
  });
});
