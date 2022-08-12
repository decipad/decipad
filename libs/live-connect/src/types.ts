export type SubscriptionId = string;

export type SubscriptionListener = (
  error: Error | undefined,
  newResult?: string
) => void;
export type Unsubscribe = () => void;

export interface LiveConnectionWorker {
  subscribe: (
    url: string,
    listener: SubscriptionListener
  ) => Promise<Unsubscribe>;
  terminate: () => void;
}
