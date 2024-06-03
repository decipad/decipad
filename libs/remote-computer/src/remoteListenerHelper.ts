import { listenerHelper, type ListenerHelper } from '@decipad/listener-helper';
import type { Computer } from '@decipad/computer-interfaces';
import { BehaviorSubject, Subject, concatMap } from 'rxjs';
import type { PromiseOrType } from '@decipad/utils';
import type { ListenerMethodName, SubscriptionCentral } from './types';

export const remoteListenerHelper = <
  TMethodName extends ListenerMethodName,
  TSubject extends ReturnType<Computer[TMethodName]['get']> = ReturnType<
    Computer[TMethodName]['get']
  >,
  TArgs extends Parameters<Computer[TMethodName]['observe']> = Parameters<
    Computer[TMethodName]['observe']
  >,
  TNotify = TSubject
>(
  methodName: TMethodName,
  subscriptionCentral: SubscriptionCentral,
  defaultValue: TSubject,
  getArgsKey: (_args: TArgs) => string,
  transform: (data: TNotify) => PromiseOrType<TSubject>
): ListenerHelper<TArgs, TSubject> => {
  const getSubject = (...args: TArgs) => {
    const subject = new Subject<TNotify>();
    subscriptionCentral.subscribe(
      methodName,
      defaultValue,
      args,
      (data) => {
        subject.next(data as unknown as TNotify);
      },
      getArgsKey
    );
    const transformedSubject = new BehaviorSubject<TSubject>(defaultValue);
    subject
      .pipe(concatMap(async (value) => transform(value)))
      .subscribe(transformedSubject);

    return transformedSubject;
  };

  return listenerHelper<TSubject, TArgs, TSubject>(getSubject);
};
