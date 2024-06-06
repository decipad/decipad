import type { TransformNotification } from '@decipad/remote-computer-worker/client';
import type {
  ListenerMethodName,
  SerializedSubject,
  SubjectDecoder,
  TMethodSubject,
  TSubscriptionParams,
  RemoteSubjectPropName,
  TPropSubscriptionParams,
  TPropSubject,
  TParametrizedSubscriptionParams,
  RemoteParametrizedSubjectMethodName,
} from '../types';
import { subjectDecoders } from './subjectDecoders';
import { getDefined } from '@decipad/utils';

type DecodeNotification = TransformNotification<
  | TSubscriptionParams<ListenerMethodName>
  | TPropSubscriptionParams<RemoteSubjectPropName>
  | TParametrizedSubscriptionParams<RemoteParametrizedSubjectMethodName>,
  SerializedSubject<ListenerMethodName | RemoteSubjectPropName>,
  TMethodSubject<ListenerMethodName> | TPropSubject<RemoteSubjectPropName>
>;

export const decodeNotification: DecodeNotification = (
  context,
  subscriptionParams,
  notification
) => {
  const methodName = subscriptionParams.type;
  const decoder: SubjectDecoder<ListenerMethodName | RemoteSubjectPropName> =
    getDefined(
      subjectDecoders[methodName],
      `could not find decoder for method ${methodName}`
    );
  return decoder(context, notification);
};
