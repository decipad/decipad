import type { BehaviorSubject, SubscriptionLike } from 'rxjs';
import type { Computer } from '@decipad/computer-interfaces';
import type {
  ListenerMethodName,
  TListenerSubscriptionParams,
  TListenerSubject,
  TListenerNotificationListener,
} from './listeners';
import type {
  ParametrizedSubjectMethodName,
  TParametrizedSubjectSubject,
} from './parametrizedSubjects';
import type {
  PlainSubjectPropName,
  TPlainSubjectSubject,
  TPlainSubjectNotificationListener,
} from './plainSubjects';

export interface TSubscriptionCentral {
  subscribe<
    TMethodName extends ListenerMethodName,
    TArgs extends TListenerSubscriptionParams<TMethodName>,
    TSubj extends TListenerSubject<TMethodName>
  >(
    subjectName: TMethodName,
    defaultValue: TSubj,
    args: TArgs,
    listener: TListenerNotificationListener<TMethodName, TSubj>,
    getArgsKey: (_args: TArgs) => string
  ): Promise<SubscriptionLike>;

  subscribeParametrizedSubject<
    TMethodName extends ParametrizedSubjectMethodName,
    TArgs extends Parameters<Computer[TMethodName]>,
    TSubj extends TParametrizedSubjectSubject<TMethodName>
  >(
    subjectName: TMethodName,
    args: TArgs,
    defaultValue: TSubj,
    getArgsKey: (_args: TArgs) => string
  ): BehaviorSubject<TSubj>;

  subscribePlainSubject<
    TPropName extends PlainSubjectPropName,
    TSubj extends TPlainSubjectSubject<TPropName>,
    TListener extends TPlainSubjectNotificationListener<TPropName>
  >(
    subjectName: TPropName,
    defaultValue: TSubj,
    listener: TListener
  ): Promise<SubscriptionLike>;
}
