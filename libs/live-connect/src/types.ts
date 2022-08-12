export type SubscriptionId = string;

export type SubscriptionListener = (
  error: Error | undefined,
  newResponse?: Response
) => void;
export type Unsubscribe = () => void;

export interface LiveConnectionWorker {
  subscribe: (
    url: string,
    listener: SubscriptionListener
  ) => Promise<Unsubscribe>;
  terminate: () => void;
}
