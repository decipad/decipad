import type { Computer } from '@decipad/computer-interfaces';
import { BehaviorSubject } from 'rxjs';
import type { RemoteSubjectMethodName, SubscriptionCentral } from '../types';

export const remoteSubject = <
  TMethodName extends RemoteSubjectMethodName,
  TSubject extends Computer[TMethodName] = Computer[TMethodName]
>(
  methodName: TMethodName,
  subscriptionCentral: SubscriptionCentral,
  defaultValue: TSubject
): BehaviorSubject<TSubject> => {
  const subject = new BehaviorSubject<TSubject>(defaultValue);
  const centralSubscription = subscriptionCentral.subscribeStatic(
    methodName,
    defaultValue,
    (data) => {
      subject.next(data as unknown as TSubject);
    }
  );
  const previousSubscribe = subject.subscribe;
  subject.subscribe = (...subscribeArgs) => {
    const subscription = previousSubscribe.apply(
      subject,
      subscribeArgs as Parameters<typeof subject.subscribe>
    );

    const previousUnsubscribe = subscription.unsubscribe;
    subscription.unsubscribe = async () => {
      previousUnsubscribe.call(subscription);
      (await centralSubscription).unsubscribe();
    };
    return subscription;
  };
  return subject;
};
