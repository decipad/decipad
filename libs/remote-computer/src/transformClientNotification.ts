import type { ClientWorkerContext } from 'libs/remote-computer-worker/src/client/types';
import type {
  ListenerMethodName,
  TMethodSubject,
  TSubscriptionParams,
} from './types';
import { getDefined } from '@decipad/utils';

type Transformer<
  TMethodName extends ListenerMethodName,
  TSubject extends TMethodSubject<TMethodName> = TMethodSubject<TMethodName>
> = (ctx: ClientWorkerContext, notification: TSubject) => TSubject;

const transformers: Partial<
  Record<ListenerMethodName, Transformer<ListenerMethodName>>
> = {
  results$: (_ctx, notification) => {
    console.log('result$ transformer', notification);
    return notification;
  },
};

export const transformClientNotification = <
  TMethodName extends ListenerMethodName,
  TSubject extends TMethodSubject<TMethodName>
>(
  ctx: ClientWorkerContext,
  { type: subjectName }: TSubscriptionParams<TMethodName>,
  notification: TSubject
): TSubject => {
  const transformer: Transformer<TMethodName, TSubject> = getDefined(
    transformers[subjectName] as Transformer<TMethodName, TSubject> | undefined,
    `No transformer for ${subjectName}`
  );
  return transformer(ctx, notification);
};
