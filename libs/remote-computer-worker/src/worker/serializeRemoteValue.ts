// eslint-disable-next-line no-restricted-imports
import type { SerializedType } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { valueEncoder } from './valueEncoder';

const initialBufferSize = 1024 * 10;
const pageSize = 1024;
const maxBufferSize = 1024 * 1024 * 10; // 10MB

export const serializeRemoteValue = async (
  cellType: SerializedType,
  value: Value.Value
): Promise<SharedArrayBuffer> => {
  if (!Value.isColumnLike(value)) {
    throw new TypeError('Expected column-like value');
  }
  const col = new Value.WriteSerializedColumn(valueEncoder(cellType), value);
  const targetBuffer = new Value.GrowableDataView(
    new SharedArrayBuffer(initialBufferSize, {
      maxByteLength: maxBufferSize,
    }),
    { pageSize }
  );
  const finalSize = await col.serialize(targetBuffer);
  return targetBuffer.seal(finalSize);
};
