import { listenerHelper, type ListenerHelper } from '@decipad/listener-helper';
import { BehaviorSubject } from 'rxjs';
import type { ListenerMethodName } from './types/listeners';
import type { TSubscriptionCentral } from './types/SubscriptionCentral';
import type { TCommonSubject, TCommonSubscriptionParams } from './types/common';

export const remoteListenerHelper = <
  TMethodName extends ListenerMethodName,
  TSubject extends TCommonSubject<TMethodName>,
  TArgs extends TCommonSubscriptionParams<TMethodName>
>(
  methodName: TMethodName,
  subscriptionCentral: TSubscriptionCentral,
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
        subject.next(data as unknown as TSubject);
      },
      getArgsKey
    );
    return subject;
  };

  return listenerHelper<TSubject, TArgs, TSubject>(getSubject);
};
