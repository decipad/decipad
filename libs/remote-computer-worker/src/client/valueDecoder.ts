// eslint-disable-next-line no-restricted-imports
import type { Result, SerializedType } from '@decipad/language-types';
import { decodeString } from './decodeString';
import { decodeNumber } from './decodeNumber';

export type ValueDecoder = (
  buffer: DataView,
  offset: number
) => [Result.OneResult, number];

const decoders: Record<SerializedType['kind'], ValueDecoder> = {
  string: decodeString,
  number: decodeNumber,
};

export const valueDecoder = (type: SerializedType): ValueDecoder =>
  decoders[type.kind];
