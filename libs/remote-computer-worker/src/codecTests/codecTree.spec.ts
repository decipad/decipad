import type { SerializedType } from '@decipad/language-types';
import { Unknown, Value } from '@decipad/language-types';
import { valueEncoder } from '../worker/valueEncoder';
import { valueDecoder } from '../client/valueDecoder';

describe('encode and decode tree', () => {
  const emptyTreeType: SerializedType = {
    kind: 'tree',
    columnNames: [],
    columnTypes: [],
  };
  const treeEncoder = valueEncoder(emptyTreeType);
  const treeDecoder = valueDecoder(emptyTreeType);

  it('can decode empty tree', async () => {
    const tree = Value.Tree.from(
      Unknown,
      { type: { kind: 'nothing' }, value: Unknown },
      [],
      []
    );
    const buffer = new DataView(
      new ArrayBuffer(1024, { maxByteLength: 1000000000 })
    );
    await treeEncoder(buffer, 0, tree);
    const [decodedTree] = await treeDecoder(buffer, 0);
    expect(decodedTree).toMatchObject(tree);
  });
});
