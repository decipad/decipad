import { Result } from '@decipad/language-interfaces';
import type { ClientWorkerContext } from '../client/types';
import { decodeMetaLabels } from '../client/decodeMetaLabels';
import { SuperArrayBuffer } from '@decipad/super-buffer';

const getRemoteMetaEncoded = async (
  ctx: ClientWorkerContext,
  valueId: string,
  start = 0,
  end = Infinity
): Promise<SuperArrayBuffer> => {
  return ctx.rpc.call('getMeta', { valueId, start, end });
};

export const getRemoteMeta = async (
  ctx: ClientWorkerContext,
  valueId: string,
  start = 0,
  end = Infinity
): Promise<NonNullable<Awaited<Result.ResultMetadataColumn['labels']>>> => {
  const buffer = await getRemoteMetaEncoded(ctx, valueId, start, end);
  return buffer && decodeMetaLabels(buffer);
};
