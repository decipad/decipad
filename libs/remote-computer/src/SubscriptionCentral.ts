import type { SubscriptionLike, Subject } from 'rxjs';
import { BehaviorSubject } from 'rxjs';
import type {
  ListenerMethodName,
  SubscriptionCentral,
  TSubscriptionParams,
  TMethodSubject,
} from './types';

const methodArgsKey = (methodName: string, argsKey: string) =>
  `${methodName}:${argsKey}`;

export const createSubscriptionCentral = (
  subscribeToRemote: <
    TMethodName extends ListenerMethodName,
    TSubsParams extends TSubscriptionParams<TMethodName>,
    TSubj extends TMethodSubject<TMethodName>
  >(
    subjectName: TMethodName,
    args: TSubsParams,
    listener: (data: TSubj) => unknown
  ) => Promise<SubscriptionLike>
): SubscriptionCentral => {
  const subscriptionCount = new Map<string, number>();
  const subjects = new Map<string, Subject<unknown>>();
  const subscriptions = new Map<string, SubscriptionLike>();

  const getObservable = async <
    TMethodName extends ListenerMethodName,
    TSubsParams extends TSubscriptionParams<TMethodName>,
    TSubj extends TMethodSubject<TMethodName>
  >(
    subjectName: TMethodName,
    args: TSubsParams,
    fullSubjectKey: string,
    defaultValue: TSubj
  ): Promise<Subject<TSubj>> => {
    console.log('Subscription central: get observable', {
      subjectName,
      args,
      fullSubjectKey,
      defaultValue,
    });
    let subject: Subject<TSubj> | undefined = subjects.get(fullSubjectKey) as
      | Subject<TSubj>
      | undefined;
    if (!subject) {
      console.log(
        'Subscription central: no subject yet, subscribing to remote',
        {
          subjectName,
          args,
        }
      );
      subject = new BehaviorSubject<TSubj>(defaultValue);
      const subscription = await subscribeToRemote(
        subjectName,
        args,
        (data: TSubj) => {
          console.log('next 1', data);
          subject!.next(data);
        }
      );
      subscriptions.set(fullSubjectKey, subscription);
    }
    console.log('Subscription central: subscribed to remote', {
      subjectName,
      args,
    });
    return subject!;
  };

  const changeSubscriptionCount = (fullSubjectKey: string, delta: number) => {
    subscriptionCount.set(
      fullSubjectKey,
      (subscriptionCount.get(fullSubjectKey) ?? 0) + delta
    );
  };

  const maybeDestroyObservable = (fullSubjectKey: string) => {
    const count = subscriptionCount.get(fullSubjectKey);
    if (count === 0) {
      subscriptions.get(fullSubjectKey)?.unsubscribe();
      subscriptionCount.delete(fullSubjectKey);
      subscriptions.delete(fullSubjectKey);
      subjects.delete(fullSubjectKey);
    }
  };

  const subscribe = async <
    TMethodName extends ListenerMethodName,
    TSubsParams extends TSubscriptionParams<TMethodName>,
    TSubj extends TMethodSubject<TMethodName>
  >(
    subjectName: TMethodName,
    defaultValue: TSubj,
    args: TSubsParams,
    listener: (data: TSubj) => unknown,
    getArgsKey: (_args: TSubsParams) => string
  ): Promise<SubscriptionLike> => {
    console.log('Subscription central: subscribe', {
      subjectName,
      args,
      defaultValue,
      getArgsKey,
    });
    const argsKey = getArgsKey(args);
    const fullSubjectKey = methodArgsKey(subjectName, argsKey);
    const observable = await getObservable<TMethodName, TSubsParams, TSubj>(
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

  return { subscribe };
};
