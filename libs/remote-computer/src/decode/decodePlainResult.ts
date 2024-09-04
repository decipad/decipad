import { type Result } from '@decipad/language-interfaces';
import { decodeType, valueDecoder } from '@decipad/remote-computer-codec';
// eslint-disable-next-line no-restricted-imports
import type { SerializedResult } from '../types/serializedTypes';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const decodePlainResult = async (
  result: SerializedResult
): Promise<Result.Result> => {
  const { type, value, meta } = result;
  const [decodedType] = decodeType(new SuperArrayBuffer(type), 0);
  const [decodedValue] = await valueDecoder(decodedType)(
    new SuperArrayBuffer(value),
    0
  );
  return {
    type: decodedType,
    value: decodedValue,
    meta: meta
      ? JSON.parse(
          new TextDecoder().decode(new SuperArrayBuffer(meta).toUint8Array())
        )
      : undefined,
  };
};
