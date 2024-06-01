import { listenerHelper, type ListenerHelper } from '@decipad/listener-helper';
import type { ListenerMethodName, SubscriptionCentral } from './types';
import type { Computer } from '@decipad/computer-interfaces';
import { BehaviorSubject } from 'rxjs';

export const remoteListenerHelper = <
  TMethodName extends ListenerMethodName,
  TSubject extends ReturnType<Computer[TMethodName]['get']>,
  TArgs extends Parameters<Computer[TMethodName]['observe']>
>(
  subscriptionCentral: SubscriptionCentral,
  methodName: ListenerMethodName,
  defaultValue: TSubject,
  getArgsKey: (_args: TArgs) => string
): ListenerHelper<TArgs, TSubject> => {
  const getSubject = (...args: TArgs) => {
    const subject = new BehaviorSubject<TSubject>(defaultValue);
    subscriptionCentral.subscribe(
      methodName,
      defaultValue,
      args,
      (data) => {
        subject.next(data as TSubject);
      },
      getArgsKey
    );
    return subject;
  };

  return listenerHelper<TSubject, TArgs, TSubject>(getSubject);
};
