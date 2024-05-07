// eslint-disable-next-line no-restricted-imports
import type { SerializedType } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { valueEncoder } from './valueEncoder';

export const serializeRemoteValue = async (
  cellType: SerializedType,
  value: Value.Value
): Promise<SharedArrayBuffer> => {
  if (!Value.isColumnLike(value)) {
    throw new TypeError('Expected column-like value');
  }
  const col = new Value.WriteSerializedColumn(valueEncoder(cellType), value);
  return col.serialize();
};
