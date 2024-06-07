import type { SubjectEncoder } from '../types/types';
import { encodeAutocompleteName } from './encodeAutocompleteName';

export const encodeAutoCompleteNames: SubjectEncoder<'getNamesDefined$'> = (
  value,
  _store,
  subscriptionId
) => {
  return {
    subscriptionId,
    names: value.map(encodeAutocompleteName),
  };
};
