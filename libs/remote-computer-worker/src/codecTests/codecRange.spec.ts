// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { valueEncoder } from '../worker/valueEncoder';
import { valueDecoder } from '../client/valueDecoder';

describe('encodes and decodes ranges', () => {
  const encodeDateRange = valueEncoder({
    kind: 'range',
    rangeOf: { kind: 'date', date: 'day' },
  });
  const decodeDateRange = valueDecoder({
    kind: 'range',
    rangeOf: { kind: 'date', date: 'day' },
  });

  it('encodes and decodes a date range', async () => {
    const buffer = new ArrayBuffer(2, { maxByteLength: 10000000 });
    const view = new Value.GrowableDataView(buffer);
    const now = BigInt(Date.now());
    const dateRange = [now, now + 1000n];
    encodeDateRange(view, 0, dateRange);
    const [decoded] = await decodeDateRange(view, 0);
    expect(decoded).toMatchObject(dateRange);
  });
});
