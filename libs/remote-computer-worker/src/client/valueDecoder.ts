// eslint-disable-next-line no-restricted-imports
import type { Result, SerializedType } from '@decipad/language-types';

export type ValueDecoder = (
  buffer: DataView,
  offset: number
) => Result.OneResult;

export const valueDecoder = (type: SerializedType): ValueDecoder => {};
