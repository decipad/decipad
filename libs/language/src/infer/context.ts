import type { ScopedInferContext } from '../scopedRealm/ScopedInferContext';

export const logRetrievedName = (
  ctx: ScopedInferContext,
  name: string | readonly [string, string]
) => {
  const nsName = typeof name === 'string' ? (['', name] as const) : name;
  if (ctx.usedNames && ctx.stack.isNameGlobal(nsName)) {
    ctx.usedNames.push(nsName);
  }
};
