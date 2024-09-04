import type { Result, SerializedType } from '@decipad/language-interfaces';
import { SuperArrayBuffer } from '@decipad/super-buffer';
import type { PromiseOrType } from '@decipad/utils';

export type RecursiveEncoder = (
  result: Result.Result,
  buffer: SuperArrayBuffer,
  offset: number,
  encoders: Record<SerializedType['kind'], RecursiveEncoder>
) => PromiseOrType<number>;
