import type {
  SubscriptionLike,
  Subject,
  Subscription,
  Observable,
  Observer,
} from 'rxjs';
import { BehaviorSubject } from 'rxjs';
import type { PlainSubjectPropName } from './types/plainSubjects';
import type { ListenerMethodName } from './types/listeners';
import type { ParametrizedSubjectMethodName } from './types/parametrizedSubjects';
import type {
  TSubscribeToRemote,
  TSubscribeToRemoteStatic,
  TSubscriptionCentral,
} from './types/SubscriptionCentral';
import type {
  TCommonSubject,
  TCommonSubjectName,
  TCommonSubscriptionParams,
  TCommonNotificationListener,
} from './types/common';

const methodArgsKey = (methodName: string, argsKey: string) =>
  `${methodName}:${argsKey}`;

export const createSubscriptionCentral = (
  subscribeToRemote: TSubscribeToRemote,
  subscribeToRemoteStatic: TSubscribeToRemoteStatic
): TSubscriptionCentral => {
  const subscriptionCount = new Map<string, number>();
  const subjects = new Map<
    string,
    BehaviorSubject<TCommonSubject<TCommonSubjectName>>
  >();
  const subscriptions = new Map<string, SubscriptionLike>();

  const getObservable = async <TSubjectName extends TCommonSubjectName>(
    subjectName: TSubjectName,
    args: TCommonSubscriptionParams<TSubjectName>,
    fullSubjectKey: string,
    defaultValue: TCommonSubject<TSubjectName>
  ): Promise<BehaviorSubject<TCommonSubject<TSubjectName>>> => {
    let subject: BehaviorSubject<TCommonSubject<TSubjectName>> | undefined =
      subjects.get(fullSubjectKey) as
        | BehaviorSubject<TCommonSubject<TSubjectName>>
        | undefined;
    if (!subject) {
      // creating subject
      subject = new BehaviorSubject<TCommonSubject<TSubjectName>>(defaultValue);
      subjects.set(
        fullSubjectKey,
        subject as unknown as BehaviorSubject<
          TCommonSubject<TCommonSubjectName>
        >
      );

      // creating subscription
      const subscription = await subscribeToRemote(
        subjectName,
        args,
        (data) => {
          subject!.next(data);
        }
      );
      subscriptions.set(fullSubjectKey, subscription);
    }
    return subject!;
  };

  const getStaticObservable = async <TPropName extends PlainSubjectPropName>(
    subjectName: TPropName,
    defaultValue: TCommonSubject<TPropName>
  ): Promise<Subject<TCommonSubject<TPropName>>> => {
    let subject: Subject<TCommonSubject<TPropName>> | undefined = subjects.get(
      subjectName
    ) as Subject<TCommonSubject<TPropName>> | undefined;
    if (!subject) {
      subject = new BehaviorSubject<TCommonSubject<TPropName>>(defaultValue);

      // creating subject
      subjects.set(
        subjectName,
        subject as unknown as BehaviorSubject<
          TCommonSubject<TCommonSubjectName>
        >
      );
      const subscription = await subscribeToRemoteStatic(
        subjectName,
        (data) => {
          subject!.next(data);
        }
      );
      subscriptions.set(subjectName, subscription);
    }
    return subject!;
  };

  const changeSubscriptionCount = (fullSubjectKey: string, delta: number) => {
    subscriptionCount.set(
      fullSubjectKey,
      (subscriptionCount.get(fullSubjectKey) ?? 0) + delta
    );
  };

  const maybeDestroyObservable = (fullSubjectKey: string) => {
    const count = subscriptionCount.get(fullSubjectKey) ?? 0;
    if (count === 0) {
      subscriptions.get(fullSubjectKey)?.unsubscribe();
      subscriptionCount.delete(fullSubjectKey);
      subscriptions.delete(fullSubjectKey);
      subjects.delete(fullSubjectKey);
    }
  };

  const subscribe = async <TMethodName extends ListenerMethodName>(
    subjectName: TMethodName,
    defaultValue: TCommonSubject<TMethodName>,
    args: TCommonSubscriptionParams<TMethodName>,
    listener: TCommonNotificationListener<TMethodName>,
    getArgsKey: (_args: TCommonSubscriptionParams<TMethodName>) => string
  ): Promise<SubscriptionLike> => {
    const argsKey = getArgsKey(args);
    const fullSubjectKey = methodArgsKey(subjectName, argsKey);
    const observable = await getObservable<TMethodName>(
      subjectName,
      args,
      fullSubjectKey,
      defaultValue
    );
    changeSubscriptionCount(fullSubjectKey, 1);
    const subscription = observable.subscribe(listener);

    return {
      unsubscribe: () => {
        changeSubscriptionCount(fullSubjectKey, -1);
        maybeDestroyObservable(fullSubjectKey);
        subscription.unsubscribe();
      },
      get closed() {
        return subscription.closed;
      },
    };
  };

  const subscribePlainSubject = async <
    TPropName extends PlainSubjectPropName,
    TSubj extends TCommonSubject<TPropName> = TCommonSubject<TPropName>,
    TListener extends TCommonNotificationListener<TPropName> = TCommonNotificationListener<TPropName>
  >(
    subjectName: TPropName,
    defaultValue: TSubj,
    listener: TListener
  ): Promise<SubscriptionLike> => {
    const observable = (await getStaticObservable(
      subjectName,
      defaultValue
    )) as Observable<TSubj>;
    changeSubscriptionCount(subjectName, 1);
    const subscription = observable.subscribe(listener);

    return {
      unsubscribe: () => {
        changeSubscriptionCount(subjectName, -1);
        maybeDestroyObservable(subjectName);
        subscription.unsubscribe();
      },
      get closed() {
        return subscription.closed;
      },
    };
  };

  const subscribeParametrizedSubject = <
    TMethodName extends ParametrizedSubjectMethodName,
    TArgs extends TCommonSubscriptionParams<TMethodName> = TCommonSubscriptionParams<TMethodName>,
    TSubj extends TCommonSubject<TMethodName> = TCommonSubject<TMethodName>
  >(
    subjectName: TMethodName,
    args: TArgs,
    defaultValue: TSubj,
    getArgsKey: (_args: TArgs) => string
  ): BehaviorSubject<TSubj> => {
    const argsKey = getArgsKey(args);
    const fullSubjectKey = methodArgsKey(subjectName, argsKey);
    const subject = new BehaviorSubject<TSubj>(defaultValue);

    const previousSubscribe = subject.subscribe;
    subject.subscribe = (...subscribeArgs) => {
      let subscription: Subscription | undefined;
      getObservable(subjectName, args, fullSubjectKey, defaultValue).then(
        (observable) => {
          subscription = observable.subscribe(
            subject as Observer<TCommonSubject<TMethodName>>
          );
          changeSubscriptionCount(fullSubjectKey, 1);
        }
      );
      const innerSubscription = previousSubscribe.apply(
        subject,
        subscribeArgs as Parameters<typeof subject.subscribe>
      );
      const previousUnsubscribe = innerSubscription.unsubscribe;
      innerSubscription.unsubscribe = () => {
        previousUnsubscribe.call(innerSubscription);
        subscription?.unsubscribe();
        changeSubscriptionCount(fullSubjectKey, -1);
        maybeDestroyObservable(fullSubjectKey);
      };

      return innerSubscription;
    };

    return subject;
  };

  return {
    subscribe,
    subscribePlainSubject,
    subscribeParametrizedSubject,
  } as TSubscriptionCentral;
};
