import {
  runCode as run,
  SerializedTypeKind,
  serializeResult,
} from '@decipad/language';

export async function runCode<T extends SerializedTypeKind>(code: string) {
  const result = await run(code);
  return serializeResult<T>(result.type, result.value);
}
