import type { SerializedType } from '@decipad/language-interfaces';
import type { SerializedSerializedType } from '../types/serializedTypes';
import { decodeUnit } from './decodeUnit';

export const decodeSerializedType = (
  type: SerializedSerializedType
): SerializedType => {
  if (type.kind === 'number') {
    return {
      ...type,
      unit: type.unit ? type.unit.map(decodeUnit) : type.unit,
    } as SerializedType;
  }
  return type as SerializedType;
};
