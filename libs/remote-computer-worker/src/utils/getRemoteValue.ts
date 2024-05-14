import type { ClientWorkerContext } from '../client/types';

export const getRemoteValue = async (
  ctx: ClientWorkerContext,
  valueId: string,
  start = 0,
  end = Infinity
): Promise<SharedArrayBuffer> => {
  const value = await ctx.rpc.call('getValue', { valueId, start, end });
  if (!(value instanceof SharedArrayBuffer)) {
    throw new TypeError(
      'Expected SharedArrayBuffer as remote `getValue()` return type'
    );
  }
  return value;
};
