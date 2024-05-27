import { listenerHelper, type ListenerHelper } from '@decipad/listener-helper';
import type {
  ListenerMethodName,
  SubscribeOptions,
  SubscriptionCentral,
} from './types';
import type { Computer } from '@decipad/computer-interfaces';
import { BehaviorSubject } from 'rxjs';
import { identity } from '@decipad/utils';

export const remoteListenerHelper = <
  TMethodName extends ListenerMethodName,
  TArgs extends SubscribeOptions<TMethodName>['options'],
  TSubject extends ReturnType<Computer[TMethodName]['get']>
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
      args,
      (data) => {
        subject.next(data as TSubject);
      },
      getArgsKey
    );
    return subject;
  };

  return listenerHelper<TSubject, TArgs, TSubject>(
    getSubject,
    identity as (data: TSubject, ...rest: unknown[]) => TSubject
  );
};
