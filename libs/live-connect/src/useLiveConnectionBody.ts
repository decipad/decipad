import { useEffect, useState } from 'react';
import { Unsubscribe } from './types';
import { useLiveConnectionWorker } from './useLiveConnectionWorker';

export interface LiveConnectionBodyResult {
  error?: Error;
  result?: string;
}

export const useLiveConnectionBody = (
  url: string
): LiveConnectionBodyResult => {
  const worker = useLiveConnectionWorker();
  const [error, setError] = useState<Error | undefined>();
  const [result, setResult] = useState<string | undefined>();

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    let canceled = false;
    (async () => {
      if (worker) {
        const unsub = await worker.subscribe(url, (err, res) => {
          setError(err);
          if (res) {
            setResult(res);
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

  return { error, result };
};
