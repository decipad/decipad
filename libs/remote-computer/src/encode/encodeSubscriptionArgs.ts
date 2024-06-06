import type { Result } from '@decipad/language-interfaces';
import type {
  ListenerMethodName,
  ListenerMethodParams,
  SerializedSubscriptionParams,
  RemoteSubjectPropName,
  RemoteParametrizedSubjectMethodName,
  TPropSubscriptionParams,
} from '../types';
import { encodeResult } from './encodeResult';
import type { Computer } from '@decipad/computer-interfaces';

export const encodeSubscriptionArgs = async <
  TMethodName extends
    | ListenerMethodName
    | RemoteSubjectPropName
    | RemoteParametrizedSubjectMethodName
>(
  methodName: TMethodName,
  _params: TMethodName extends ListenerMethodName
    ? ListenerMethodParams<TMethodName>
    : TMethodName extends RemoteSubjectPropName
    ? TPropSubscriptionParams<TMethodName>['params']
    : TMethodName extends RemoteParametrizedSubjectMethodName
    ? Parameters<Computer[TMethodName]>
    : never
): Promise<SerializedSubscriptionParams<TMethodName>> => {
  switch (methodName) {
    case 'results': {
      return [] as SerializedSubscriptionParams<TMethodName>;
    }
    case 'explainDimensions$': {
      const params = _params as ListenerMethodParams<'explainDimensions$'>;
      return encodeResult(params[0] as Result.Result);
    }
  }
  return _params as SerializedSubscriptionParams<TMethodName>;
};
