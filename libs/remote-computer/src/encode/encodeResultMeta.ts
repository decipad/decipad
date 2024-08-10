import type { Result } from '@decipad/language-interfaces';

export const encodeResultMeta = async (
  _meta: Result.Result['meta']
): Promise<ArrayBuffer | undefined> => {
  if (!_meta) {
    return undefined;
  }

  const meta = _meta();
  return new TextEncoder().encode(
    JSON.stringify({
      ...meta,
      labels: await meta?.labels,
    })
  );
};
