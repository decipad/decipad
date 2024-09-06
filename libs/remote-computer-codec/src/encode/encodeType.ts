import stringify from 'json-stringify-safe';
import type { SerializedType } from '@decipad/language-interfaces';
import { encodeString } from './encodeString';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const encodeType = (
  buffer: SuperArrayBuffer,
  offset: number,
  type: SerializedType
): number => encodeString(buffer, offset, stringify(type));
