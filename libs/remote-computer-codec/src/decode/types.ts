import type { Result, SerializedType } from '@decipad/language-interfaces';
import { SuperArrayBuffer } from '@decipad/super-buffer';
import type { PromiseOrType } from '@decipad/utils';

export type RecursiveDecoder = (
  type: SerializedType,
  buffer: SuperArrayBuffer,
  offset: number,
  decoders: Record<SerializedType['kind'], RecursiveDecoder>
) => PromiseOrType<[Result.OneResult, number]>;

export type ValueDecoder = (
  buffer: SuperArrayBuffer,
  offset: number
) => PromiseOrType<[Result.OneResult, number]>;
