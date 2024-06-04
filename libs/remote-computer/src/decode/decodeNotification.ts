import type { TransformNotification } from '@decipad/remote-computer-worker/client';
import type {
  ListenerMethodName,
  SerializedSubject,
  SubjectDecoder,
  TMethodSubject,
  TSubscriptionParams,
} from '../types';
import { subjectDecoders } from './subjectDecoders';
import type { PromiseOrType } from '@decipad/utils';
import { getDefined } from '@decipad/utils';

type DecodeNotification = TransformNotification<
  TSubscriptionParams<ListenerMethodName>,
  SerializedSubject<ListenerMethodName>,
  TMethodSubject<ListenerMethodName>
>;

export const decodeNotification: DecodeNotification = (
  context,
  subscriptionParams,
  notification: SerializedSubject<ListenerMethodName>
): PromiseOrType<TMethodSubject<ListenerMethodName>> => {
  const methodName = subscriptionParams.type;
  const decoder: SubjectDecoder<ListenerMethodName> = getDefined(
    subjectDecoders[methodName],
    `could not find decoder for method ${methodName}`
  );
  return decoder(context, notification);
};
