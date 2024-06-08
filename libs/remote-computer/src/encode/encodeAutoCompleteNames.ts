import type { RemoteValueStore } from '@decipad/remote-computer-worker/client';
import type { AutocompleteName } from '..';
import { encodeAutocompleteName } from './encodeAutocompleteName';
import type { SerializedAutocompleteNames } from '../types/serializedTypes';

export const encodeAutoCompleteNames = (
  value: AutocompleteName[],
  _store: RemoteValueStore,
  subscriptionId?: string
): SerializedAutocompleteNames => {
  return {
    subscriptionId,
    names: value.map(encodeAutocompleteName),
  };
};
