import type { ClientWorkerContext } from 'libs/remote-computer-worker/src/client/types';

export const transformClientNotification = <TSubject>(
  ctx: ClientWorkerContext,
  subscriptionParams: object,
  notification: object
): TSubject => {};
