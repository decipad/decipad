import { BehaviorSubject } from 'rxjs';
import { listenerHelper, type ListenerHelper } from '@decipad/listener-helper';
import type { ListenerMethodName } from '../types/listeners';
import type { TSubscriptionCentral } from '../types/SubscriptionCentral';
import type {
  TCommonSubject,
  TCommonSubscriptionParams,
} from '../types/common';

export const remoteListenerHelper = <
  TMethodName extends ListenerMethodName,
  TSubject extends TCommonSubject<TMethodName> = TCommonSubject<TMethodName>,
  TArgs extends TCommonSubscriptionParams<TMethodName> = TCommonSubscriptionParams<TMethodName>
>(
  methodName: TMethodName,
  subscriptionCentral: TSubscriptionCentral,
  defaultValue: TSubject,
  getArgsKey: (_args: TArgs) => string
): ListenerHelper<TArgs, TSubject> => {
  const getSubject = (...args: TArgs): BehaviorSubject<TSubject> => {
    const subject = new BehaviorSubject<TSubject>(defaultValue);
    const centralSubscription = subscriptionCentral.subscribe(
      methodName,
      defaultValue,
      args,
      (data) => {
        console.log('data received', { methodName, args, data });
        return subject.next(data as TSubject);
      },
      getArgsKey
    );
    const previousSubscribe = subject.subscribe;
    subject.subscribe = (...subscribeArgs) => {
      console.log('remoteListenerHelper, subscribing', methodName, args);
      const subscription = previousSubscribe.apply(
        subject,
        subscribeArgs as Parameters<typeof subject.subscribe>
      );

      const previousUnsubscribe = subscription.unsubscribe;
      subscription.unsubscribe = async () => {
        previousUnsubscribe.call(subscription);
        console.log('remoteListenerHelper: unsubscribing', methodName);
        (await centralSubscription).unsubscribe();
      };
      return subscription;
    };

    subject.subscribe((v) => {
      console.log('SPY remoteListenerHelper: subject value', methodName, v);
    });

    return subject;
  };

  return listenerHelper<TSubject, TArgs, TSubject>(getSubject);
};
