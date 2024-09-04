// eslint-disable-next-line no-restricted-imports
import type { Result, SerializedType } from '@decipad/language-interfaces';
import { Unknown } from '@decipad/language-interfaces';
import { encodeType } from './encodeType';
import type { RecursiveEncoder } from './types';
import { encodeResultMeta } from './encodeResultMeta';
import { SuperArrayBuffer } from '@decipad/super-buffer';

const undefinedResult: Result.Result = {
  type: { kind: 'nothing' },
  value: Unknown,
  meta: undefined,
};

export const encodeResult = async (
  buffer: SuperArrayBuffer,
  _offset: number,
  result: Result.Result,
  encoders: Record<SerializedType['kind'], RecursiveEncoder>
): Promise<number> => {
  if (result.value === undefined) {
    return encodeResult(buffer, _offset, undefinedResult, encoders);
  }

  let offset = _offset;
  offset = encodeType(buffer, offset, result.type);
  offset = await encoders[result.type.kind](result, buffer, offset, encoders);
  return encodeResultMeta(buffer, offset, result.meta);
};
