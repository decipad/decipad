import { expect, describe, it } from 'vitest';
// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import { valueEncoder } from '../encode/valueEncoder';
import { valueDecoder } from '../decode/valueDecoder';
import { SuperArrayBuffer } from '@decipad/super-buffer';

describe('encodes and decodes booleans', () => {
  const encodeBoolean = valueEncoder({ kind: 'boolean' });
  const decodeBoolean = valueDecoder({ kind: 'boolean' });

  it('encodes and decodes true', async () => {
    const view = new SuperArrayBuffer();
    const bool = true;
    await encodeBoolean(view, 0, bool, undefined);
    const [decoded] = await decodeBoolean(view, 0);
    expect(decoded).toStrictEqual(bool);
  });

  it('encodes and decodes false', async () => {
    const view = new SuperArrayBuffer();
    const bool = false;
    await encodeBoolean(view, 0, bool, undefined);
    const [decoded] = await decodeBoolean(view, 0);
    expect(decoded).toStrictEqual(bool);
  });
});
