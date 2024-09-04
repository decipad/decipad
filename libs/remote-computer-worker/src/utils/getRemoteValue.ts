import { SuperArrayBuffer } from '@decipad/super-buffer';
import type { ClientWorkerContext } from '../client/types';

export const getRemoteValue = async (
  ctx: ClientWorkerContext,
  valueId: string,
  start = 0,
  end = Infinity
): Promise<SuperArrayBuffer> => {
  // TODO: hydrate the buffer
  return new SuperArrayBuffer(
    (await ctx.rpc.call('getValue', {
      valueId,
      start,
      end,
    })) as ArrayBuffer[]
  );
};
