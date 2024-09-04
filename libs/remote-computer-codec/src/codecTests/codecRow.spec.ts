import { expect, describe, it } from 'vitest';
import type { SerializedTypes } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { N } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { valueEncoder } from '../encode/valueEncoder';
import { valueDecoder } from '../decode/valueDecoder';
import { SuperArrayBuffer } from '@decipad/super-buffer';

describe('encodes and decodes row', () => {
  it('encodes and decodes a row', async () => {
    const type: SerializedTypes.Row = {
      kind: 'row',
      rowCellNames: ['dateColumn', 'numberColumn'],
      rowCellTypes: [{ kind: 'date', date: 'day' }, { kind: 'number' }],
      rowIndexName: 'dateColumn',
    };
    const encodeRow = valueEncoder(type);
    const decodeRow = valueDecoder(type);

    const view = new SuperArrayBuffer(undefined, { pageSize: 2 });
    const row = [BigInt(Date.now()), N(33, 2)];
    await encodeRow(view, 0, row, undefined);
    const [decoded] = await decodeRow(view, 0);
    expect(decoded).toMatchObject(row);
  });
});
