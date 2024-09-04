import type { AutocompleteNameWithSerializedType } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { encodeType } from '@decipad/remote-computer-codec';
// eslint-disable-next-line no-restricted-imports
import type { SerializedAutocompleteName } from '../types/serializedTypes';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const encodeAutocompleteName = (
  value: AutocompleteNameWithSerializedType
): SerializedAutocompleteName => {
  const buffer = new SuperArrayBuffer();
  const typeLength = encodeType(buffer, 0, value.serializedType);
  return {
    ...value,
    serializedType: buffer.seal(typeLength).constituents(),
  };
};
