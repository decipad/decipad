// eslint-disable-next-line no-restricted-imports
import { Unknown, Value } from '@decipad/language-types';
import { valueDecoder } from '../client/valueDecoder';
import { valueEncoder } from '../worker/valueEncoder';

describe('encodes and decodes dates', () => {
  const encodeDate = valueEncoder({ kind: 'date', date: 'day' });
  const decodeDate = valueDecoder({ kind: 'date', date: 'day' });

  it('encodes and decodes a known date', async () => {
    const buffer = new ArrayBuffer(2, { maxByteLength: 10000000 });
    const view = new Value.GrowableDataView(buffer);
    const date = BigInt(Date.now());
    encodeDate(view, 0, date);
    const [decoded] = await decodeDate(view, 0);
    expect(decoded).toStrictEqual(date);
  });

  it('encodes and decodes undefined date', async () => {
    const buffer = new ArrayBuffer(2, { maxByteLength: 10000000 });
    const view = new Value.GrowableDataView(buffer);
    const date = undefined;
    encodeDate(view, 0, date);
    const [decoded] = await decodeDate(view, 0);
    expect(decoded).toStrictEqual(Unknown);
  });
});
