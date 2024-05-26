import type { RemoteWorker } from '@decipad/remote-computer-worker/client';
import type { ListenerMethodName, SubscribeOptions } from './types';
import type { ListenerHelper, Computer } from '@decipad/computer-interfaces';

export const remoteListenerHelper = <TMethodName extends ListenerMethodName>(
  worker: RemoteWorker<SubscribeOptions<TMethodName>, object>,
  methodName: ListenerMethodName
): ListenerHelper<
  SubscribeOptions<TMethodName>['options'],
  ReturnType<Computer[TMethodName]['get']>
> => {
  console.log(worker, methodName);
};
