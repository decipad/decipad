import { ImportElementSource } from '@decipad/editor-types';
import { Result } from '@decipad/computer';
import { useEffect, useState } from 'react';
import { Unsubscribe } from './types';
import { useLiveConnectionWorker } from './useLiveConnectionWorker';

export interface LiveConnectionResponseResult {
  error?: Error;
  result?: Result.Result;
}

export interface LiveConnectionProps {
  url: string;
  options?: RequestInit;
  source?: ImportElementSource;
}

export const useLiveConnectionResponse = ({
  url,
  source,
  options,
}: LiveConnectionProps): LiveConnectionResponseResult => {
  const worker = useLiveConnectionWorker();
  const [error, setError] = useState<Error | undefined>();
  const [result, setResult] = useState<Result.Result | undefined>();

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    let canceled = false;
    (async () => {
      if (worker) {
        const unsub = await worker.subscribe(
          { url, options, source },
          (err, res) => {
            setError(err);
            if (res) {
              setResult(res);
            }
          }
        );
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
  }, [options, source, url, worker]);

  return { error, result };
};
