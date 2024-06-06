import type { BehaviorSubject } from 'rxjs';
import type {
  ParametrizedSubjectMethodName,
  TParametrizedSubjectSubject,
  TParametrizedSubjectSubscriptionParams,
} from '../types/parametrizedSubjects';
import type { TSubscriptionCentral } from '../types/SubscriptionCentral';

export const remoteParametrizedSubject = <
  TMethodName extends ParametrizedSubjectMethodName,
  TSubject extends TParametrizedSubjectSubject<TMethodName>,
  TArgs extends TParametrizedSubjectSubscriptionParams<TMethodName>
>(
  methodName: TMethodName,
  args: TArgs,
  subscriptionCentral: TSubscriptionCentral,
  defaultValue: TSubject,
  getArgsKey: (_args: TArgs) => string
): BehaviorSubject<TSubject> => {
  return subscriptionCentral.subscribeParametrizedSubject(
    methodName,
    args,
    defaultValue,
    getArgsKey
  );
};
