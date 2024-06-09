import { type Result } from '@decipad/language-interfaces';
import { decodeType, valueDecoder } from '@decipad/remote-computer-codec';
// eslint-disable-next-line no-restricted-imports
import type { SerializedResult } from '../types/serializedTypes';

export const decodePlainResult = async (
  result: SerializedResult
): Promise<Result.Result> => {
  console.log('decodePlainResult', result);
  const { type, value } = result;
  const [decodedType] = decodeType(new DataView(type), 0);
  console.log('decoded type', decodedType);
  const [decodedValue] = await valueDecoder(decodedType)(
    new DataView(value),
    0
  );
  return {
    type: decodedType,
    value: decodedValue,
  };
};
