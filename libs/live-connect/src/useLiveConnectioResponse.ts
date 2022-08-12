import { useEffect, useState } from 'react';
import { Unsubscribe } from './types';
import { useLiveConnectionWorker } from './useLiveConnectionWorker';

export interface LiveConnectionResponseResult {
  error?: Error;
  response?: Response;
}

export const useLiveConnectionResponse = (
  url: string
): LiveConnectionResponseResult => {
  const worker = useLiveConnectionWorker();
  const [error, setError] = useState<Error | undefined>();
  const [response, setResponse] = useState<Response | undefined>();

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    let canceled = false;
    (async () => {
      if (worker) {
        const unsub = await worker.subscribe(url, (err, res) => {
          setError(err);
          if (res) {
            setResponse(res);
          }
        });
        if (canceled) {
          // canceled in the meantime
          unsub();
        } else {
          unsubscribe = unsub;
        }
      }
    })();

    return () => {
      canceled = true;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [url, worker]);

  return { error, response };
};
