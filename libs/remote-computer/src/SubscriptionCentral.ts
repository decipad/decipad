import type { SubscriptionLike } from 'rxjs';
import { Subject } from 'rxjs';
import type { SubscriptionCentral } from './types';
import type { TBaseNotificationParams } from '@decipad/remote-computer-worker/client';

const methodArgsKey = (methodName: string, argsKey: string) =>
  `${methodName}:${argsKey}`;

export const createSubscriptionCentral = (
  subscribeToRemote: <TArgs extends unknown[], TSubject extends object>(
    subjectName: string,
    args: TArgs,
    listener: (data: TBaseNotificationParams<TSubject>) => unknown
  ) => Promise<SubscriptionLike>
): SubscriptionCentral => {
  const subscriptionCount = new Map<string, number>();
  const observables = new Map<string, Subject<unknown>>();
  const subscriptions = new Map<string, SubscriptionLike>();

  const getObservable = async <
    TArgs extends unknown[],
    TSubject extends object
  >(
    subjectName: string,
    args: TArgs,
    fullSubjectKey: string
  ) => {
    let observable: Subject<TBaseNotificationParams<TSubject>> | undefined =
      observables.get(fullSubjectKey) as
        | Subject<TBaseNotificationParams<TSubject>>
        | undefined;
    if (!observable) {
      console.log('creating observable');
      observable = new Subject<TBaseNotificationParams<TSubject>>();
      const subscription = await subscribeToRemote(
        subjectName,
        args,
        (data: TBaseNotificationParams<TSubject>) => {
          console.log('next 1', data);
          observable!.next(data);
        }
      );
      subscriptions.set(fullSubjectKey, subscription);
    }
    return observable!;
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
      observables.delete(fullSubjectKey);
    }
  };

  const subscribe = async <TArgs extends unknown[], TSubject extends object>(
    subjectName: string,
    args: TArgs,
    getArgsKey: (_args: TArgs) => string,
    listener: (data: TBaseNotificationParams<TSubject>) => unknown
  ): Promise<SubscriptionLike> => {
    const argsKey = getArgsKey(args);
    const fullSubjectKey = methodArgsKey(subjectName, argsKey);
    const observable = await getObservable<TArgs, TSubject>(
      subjectName,
      args,
      fullSubjectKey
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

  return { subscribe } as SubscriptionCentral;
};
