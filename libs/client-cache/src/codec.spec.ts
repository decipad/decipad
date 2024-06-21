import { describe, it, expect } from 'vitest';
// eslint-disable-next-line no-restricted-imports
import { createResizableArrayBuffer } from '@decipad/language-utils';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { encodingToBuffer } from './encode';
import { decodeFromBuffer } from './decode';

describe('cache value encode and decode', () => {
  it('can decode an empty cache value', async () => {
    const encode = encodingToBuffer({ rootValueKeys: [] });
    const decode = decodeFromBuffer;

    const buffer = createResizableArrayBuffer();
    const dataView = new Value.GrowableDataView(buffer);

    const length = await encode({}, buffer, dataView);
    const finalBuffer = dataView.seal(length);
    const result = await decode(new DataView(finalBuffer));
    expect(result).toEqual({});
  });
});
