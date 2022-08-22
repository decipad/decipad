import { ColumnTypeCoercion, ImportElementSource } from '@decipad/editor-types';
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
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions: Array<ColumnTypeCoercion>;
}

export const useLiveConnectionResponse = ({
  url,
  source,
  options,
  useFirstRowAsHeader,
  columnTypeCoercions,
}: LiveConnectionProps): LiveConnectionResponseResult => {
  const worker = useLiveConnectionWorker();
  const [error, setError] = useState<Error | undefined>();
  const [result, setResult] = useState<Result.Result | undefined>();

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    let canceled = false;
    (async () => {
      if (worker) {
        try {
          unsubscribe = await worker.subscribe(
            { url, options, source, useFirstRowAsHeader, columnTypeCoercions },
            (err, res) => {
              if (!canceled) {
                setError(err);
                if (res) {
                  setResult(res);
                }
              }
            }
          );
        } catch (err) {
          setError(err as Error);
        }
      }
    })();

    return () => {
      canceled = true;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [columnTypeCoercions, options, source, url, useFirstRowAsHeader, worker]);

  useEffect(() => {
    worker?.worker.addEventListener('error', (ev) => {
      console.error('Error detected on worker', ev);
      setError(new Error(ev.message));
    });
  }, [worker?.worker]);

  return { error, result };
};
