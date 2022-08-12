export type SubscriptionId = string;

export type RPCResponse = Omit<
  Response,
  | 'clone'
  | 'arrayBuffer'
  | 'blob'
  | 'formData'
  | 'json'
  | 'text'
  | 'body'
  | 'bodyUsed'
> & {
  body: string;
};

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
