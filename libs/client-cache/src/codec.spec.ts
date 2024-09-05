import { describe, it, expect } from 'vitest';
// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import { encodingToBuffer } from './encode';
import { decodeFromBuffer } from './decode';
import { SuperArrayBuffer } from '@decipad/super-buffer';

describe('cache value encode and decode', () => {
  it('can decode an empty cache value', async () => {
    const encode = encodingToBuffer({ rootValueKeys: [] });
    const decode = decodeFromBuffer;

    const dataView = new SuperArrayBuffer();

    const length = await encode({}, dataView);
    const finalBuffer = dataView.seal(length);
    const result = await decode(finalBuffer);
    expect(result).toEqual({});
  });

  it("does not encode if it doesn't have the key", async () => {
    const encode = encodingToBuffer({ rootValueKeys: [] });
    const decode = decodeFromBuffer;

    const dataView = new SuperArrayBuffer();

    const length = await encode({ key1: 'ABC', key2: 42 }, dataView);
    const finalBuffer = dataView.seal(length);
    const result = await decode(finalBuffer);
    expect(result).toEqual({});
  });

  it('encodes if it has the key', async () => {
    const encode = encodingToBuffer({ rootValueKeys: ['key1'] });
    const decode = decodeFromBuffer;

    const dataView = new SuperArrayBuffer();

    const length = await encode({ key1: 'ABC', key2: 42 }, dataView);
    const finalBuffer = dataView.seal(length);
    const result = await decode(finalBuffer);
    expect(result).toEqual({ key1: 'ABC' });
  });

  it('encodes deeply if it has the key', async () => {
    const encode = encodingToBuffer({ rootValueKeys: ['key1.key2.key3'] });
    const decode = decodeFromBuffer;

    const dataView = new SuperArrayBuffer();

    const length = await encode(
      {
        key1: {
          key2: {
            key3: 'ABC',
            willNotUseThisKey: 42,
          },
          willNotUseThisKey: 42,
        },
        willNotUseThisKey: 42,
      },
      dataView
    );
    const finalBuffer = dataView.seal(length);
    const result = await decode(finalBuffer);
    expect(result).toEqual({
      key1: {
        key2: {
          key3: 'ABC',
        },
      },
    });
  });

  it('encodes deeply if it has the beginning of the key', async () => {
    const encode = encodingToBuffer({ rootValueKeys: ['key1'] });
    const decode = decodeFromBuffer;

    const dataView = new SuperArrayBuffer();

    const length = await encode(
      {
        key1: {
          key2: {
            key3: 'ABC',
          },
        },
        willNotUseThisKey: 42,
      },
      dataView
    );
    const finalBuffer = dataView.seal(length);
    const result = await decode(finalBuffer);
    expect(result).toEqual({
      key1: {
        key2: {
          key3: 'ABC',
        },
      },
    });
  });

  it('encodes array buffers as well as JSON or array values', async () => {
    const encode = encodingToBuffer({
      rootValueKeys: ['key1.key2.key3', 'key1.key2.key4', 'key1.key2.key6'],
    });
    const decode = decodeFromBuffer;

    const dataView = new SuperArrayBuffer();

    const innerBuffer = new ArrayBuffer(3);
    const view = new Uint8Array(innerBuffer);
    view[0] = 65;
    view[1] = 66;
    view[2] = 67;

    const length = await encode(
      {
        key1: {
          key2: {
            key3: innerBuffer,
            willNotUseThisKey: 42,
            key4: {
              key5: 'ABC',
            },
            key6: [innerBuffer, innerBuffer, { c: 3 }],
          },
          willNotUseThisKey: 42,
        },
        willNotUseThisKey: 42,
      },
      dataView
    );
    const finalBuffer = dataView.seal(length);

    const result = await decode(finalBuffer);
    expect(result).toEqual({
      key1: {
        key2: {
          key3: new SuperArrayBuffer([innerBuffer]),
          key4: {
            key5: 'ABC',
          },
          key6: [
            new SuperArrayBuffer([innerBuffer]),
            new SuperArrayBuffer([innerBuffer]),
            { c: 3 },
          ],
        },
      },
    });
  });

  it('encodes array buffers after root', async () => {
    const encode = encodingToBuffer({
      rootValueKeys: ['key1'],
    });
    const decode = decodeFromBuffer;

    const dataView = new SuperArrayBuffer();

    const innerBuffer = new ArrayBuffer(3);
    const view = new Uint8Array(innerBuffer);
    view[0] = 65;
    view[1] = 66;
    view[2] = 67;

    const length = await encode(
      {
        key1: [innerBuffer, innerBuffer, innerBuffer],
      },
      dataView
    );
    const finalBuffer = dataView.seal(length);

    const result = await decode(finalBuffer);
    expect(result).toEqual({
      key1: [
        new SuperArrayBuffer([innerBuffer]),
        new SuperArrayBuffer([innerBuffer]),
        new SuperArrayBuffer([innerBuffer]),
      ],
    });
  });
});
