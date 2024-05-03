// eslint-disable-next-line no-restricted-imports
import type { Type } from '@decipad/language-types';

export const isErrorType = (
  type: Type
): type is Type & { errorCause: NonNullable<Type['errorCause']> } =>
  type.errorCause != null;
