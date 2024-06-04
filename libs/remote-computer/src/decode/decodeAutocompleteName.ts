// eslint-disable-next-line no-restricted-imports
import { decodeType } from '@decipad/remote-computer-codec';
import type { SerializedAutocompleteName } from '../types';
import type { AutocompleteName } from '@decipad/language-interfaces';

export const decodeAutocompleteName = (
  value: SerializedAutocompleteName
): AutocompleteName => {
  return {
    ...value,
    type: decodeType(new DataView(value.type), 0)[0],
  };
};
