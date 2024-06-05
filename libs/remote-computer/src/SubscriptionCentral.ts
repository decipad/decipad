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
} from './types';

const methodArgsKey = (methodName: string, argsKey: string) =>
  `${methodName}:${argsKey}`;

export const createSubscriptionCentral = (
  subscribeToRemote: SubscribeToRemote,
  subscribeToRemoteStatic: SubscribeToRemoteStatic
): SubscriptionCentral => {
  const subscriptionCount = new Map<string, number>();
  const subjects = new Map<string, Subject<unknown>>();
  const subscriptions = new Map<string, SubscriptionLike>();

  const getObservable = async <
    TMethodName extends ListenerMethodName,
    TSubsParams extends ListenerMethodParams<TMethodName>,
    TSubj extends TMethodSubject<TMethodName>
  >(
    subjectName: TMethodName,
    args: TSubsParams,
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

  const subscribeStatic = async <
    TPropName extends RemoteSubjectPropName,
    TSubj extends TPropSubject<TPropName>
  >(
    subjectName: TPropName,
    defaultValue: TSubj,
    listener: TPropListener<TPropName, TSubj>
  ): Promise<SubscriptionLike> => {
    const observable = await getStaticObservable<TPropName, TSubj>(
      subjectName,
      defaultValue
    );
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

  return { subscribe, subscribeStatic };
};
