// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';

export const shouldCreateRemoteValueReference = (
  value: Value.Value
): boolean => {
  if (Value.isColumnLike(value)) {
    return true;
  }
  return false;
};
