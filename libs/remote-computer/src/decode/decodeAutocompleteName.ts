// eslint-disable-next-line no-restricted-imports
import { decodeType } from '@decipad/remote-computer-codec';
import type { AutocompleteNameWithSerializedType } from '@decipad/language-interfaces';
import type { SerializedAutocompleteName } from '../types/serializedTypes';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const decodeAutocompleteName = (
  value: SerializedAutocompleteName
): AutocompleteNameWithSerializedType => {
  const serializedType = decodeType(
    new SuperArrayBuffer(value.serializedType),
    0
  )[0];
  return {
    ...value,
    kind: serializedType.kind,
    serializedType,
  };
};
