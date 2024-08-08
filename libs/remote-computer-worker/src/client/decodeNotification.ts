import type {
  TBaseNotificationParams,
  TSerializedNotificationParams,
} from '../types';
import type { ClientWorkerContext } from './types';
import { decodeRemoteValue } from './decodeRemoteValue';

export const decodeNotification = async <TMeta extends object = object>(
  ctx: ClientWorkerContext,
  _subscriptionParams: object,
  _notification: object
): Promise<TBaseNotificationParams<TMeta>> => {
  const notification = _notification as TSerializedNotificationParams<TMeta>;
  const { result } = notification;
  return {
    ...notification,
    result:
      result == null
        ? undefined
        : {
            type: result.type,
            value: (
              await decodeRemoteValue(
                ctx,
                new DataView(result.value),
                0,
                result.type
              )
            )[0],
            meta: {
              ...result.meta,
              labels: result.meta.labels
                ? Promise.resolve(result.meta.labels)
                : undefined,
            },
          },
  };
};
