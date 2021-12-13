import {
  Result,
  runCode as run,
  SerializedTypeKind,
  serializeType,
  serializeValue,
} from '@decipad/language';

export async function runCode<T extends SerializedTypeKind>(code: string) {
  const result = await run(code);
  return {
    type: serializeType(result.type),
    value: serializeValue(result.value),
  } as Result<T>;
}
