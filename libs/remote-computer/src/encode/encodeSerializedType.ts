import type { SerializedType } from '@decipad/language-interfaces';
import type { SerializedSerializedType } from '../types/serializedTypes';
import { encodeUnit } from './encodeUnit';
import { encodeErrorSpec } from './encodeErrorSpec';

export const encodeSerializedType = (
  type: SerializedType
): SerializedSerializedType => {
  if (type.kind === 'number') {
    return {
      ...type,
      unit: type.unit?.map(encodeUnit),
    } as SerializedSerializedType;
  }
  if (type.kind === 'type-error') {
    return {
      ...type,
      errorCause: encodeErrorSpec(type.errorCause),
    } as SerializedSerializedType;
  }
  return type as SerializedSerializedType;
};
