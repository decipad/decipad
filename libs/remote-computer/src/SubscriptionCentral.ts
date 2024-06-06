import type { SubscriptionLike, Subject } from 'rxjs';
import { BehaviorSubject } from 'rxjs';
import type {
  ListenerMethodName,
  SubscriptionCentral,
  TMethodSubject,
  ListenerMethodParams,
  RemoteSubjectPropName,
  TPropListener,
  TPropSubject,
  SubscribeToRemote,
  SubscribeToRemoteStatic,
  RemoteParametrizedSubjectMethodName,
  TParametrizedSubject,
} from './types';
import type { Computer } from '@decipad/computer-interfaces';

const methodArgsKey = (methodName: string, argsKey: string) =>
  `${methodName}:${argsKey}`;

export const createSubscriptionCentral = (
  subscribeToRemote: SubscribeToRemote,
  subscribeToRemoteStatic: SubscribeToRemoteStatic
): SubscriptionCentral => {
  const subscriptionCount = new Map<string, number>();
  const subjects = new Map<string, Subject<unknown>>();
  const subscriptions = new Map<string, SubscriptionLike>();

  const getObservable = async <TSubj>(
    subjectName: string,
    args: Array<unknown>,
    fullSubjectKey: string,
    defaultValue: TSubj
  ): Promise<Subject<TSubj>> => {
    let subject: Subject<TSubj> | undefined = subjects.get(fullSubjectKey) as
      | Subject<TSubj>
      | undefined;
    if (!subject) {
      subject = new BehaviorSubject<TSubj>(defaultValue);
      const subscription = await subscribeToRemote(
        subjectName,
        args,
        (data: TSubj) => {
          subject!.next(data);
        }
      );
      subscriptions.set(fullSubjectKey, subscription);
    }
    return subject!;
  };

  const getStaticObservable = async <
    TPropName extends RemoteSubjectPropName,
    TSubj extends TPropSubject<TPropName>
  >(
    subjectName: TPropName,
    defaultValue: TSubj
  ): Promise<Subject<TSubj>> => {
    let subject: Subject<TSubj> | undefined = subjects.get(subjectName) as
      | Subject<TSubj>
      | undefined;
    if (!subject) {
      subject = new BehaviorSubject<TSubj>(defaultValue);
      const subscription = await subscribeToRemoteStatic(
        subjectName,
        (data: TSubj) => {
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
    TSubsParams extends ListenerMethodParams<TMethodName>,
    TSubj extends TMethodSubject<TMethodName>
  >(
    subjectName: TMethodName,
    defaultValue: TSubj,
    args: TSubsParams,
    listener: (data: TSubj) => unknown,
    getArgsKey: (_args: TSubsParams) => string
  ): Promise<SubscriptionLike> => {
    const argsKey = getArgsKey(args);
    const fullSubjectKey = methodArgsKey(subjectName, argsKey);
    const observable = await getObservable(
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

  const subscribeStatic = async <
    TPropName extends RemoteSubjectPropName,
    TSubj extends TPropSubject<TPropName>
  >(
    subjectName: TPropName,
    defaultValue: TSubj,
    listener: TPropListener<TPropName, TSubj>
  ): Promise<SubscriptionLike> => {
    const observable = await getStaticObservable(subjectName, defaultValue);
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
    TMethodName extends RemoteParametrizedSubjectMethodName,
    TArgs extends Parameters<Computer[TMethodName]>,
    TSubj extends TParametrizedSubject<TMethodName>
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
      let subscription: SubscriptionLike | undefined;
      getObservable<TSubj>(
        subjectName,
        args,
        fullSubjectKey,
        defaultValue
      ).then((observable) => {
        subscription = observable.subscribe(subject);
        changeSubscriptionCount(fullSubjectKey, 1);
      });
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

  return { subscribe, subscribeStatic, subscribeParametrizedSubject };
};
