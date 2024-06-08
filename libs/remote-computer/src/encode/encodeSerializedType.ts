import type { SerializedType } from '@decipad/language-interfaces';
import type { SerializedSerializedType } from '../types/serializedTypes';
import { encodeUnit } from './encodeUnit';

export const encodeSerializedType = (
  type: SerializedType
): SerializedSerializedType => {
  if (type.kind === 'number') {
    return {
      ...type,
      unit: type.unit?.map(encodeUnit),
    } as SerializedSerializedType;
  }
  return type as SerializedSerializedType;
};
