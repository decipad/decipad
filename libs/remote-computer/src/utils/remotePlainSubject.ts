import { BehaviorSubject } from 'rxjs';
import type {
  PlainSubjectPropName,
  TPlainSubjectSubject,
} from '../types/plainSubjects';
import type { TSubscriptionCentral } from '../types/SubscriptionCentral';

export const remotePlainSubject = <
  TPropName extends PlainSubjectPropName,
  TSubject extends TPlainSubjectSubject<TPropName>
>(
  propName: TPropName,
  subscriptionCentral: TSubscriptionCentral,
  defaultValue: TSubject
): BehaviorSubject<TSubject> => {
  const subject = new BehaviorSubject<TSubject>(defaultValue);
  const centralSubscription = subscriptionCentral.subscribePlainSubject(
    propName,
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
