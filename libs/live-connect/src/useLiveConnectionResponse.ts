import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ColIndex,
  ImportElementSource,
  LiveQueryElement,
  TableCellType,
} from '@decipad/editor-types';
import { formatError } from '@decipad/format';
import type { ImportResult } from '@decipad/import';
// eslint-disable-next-line no-restricted-imports
import { hydrateType } from '@decipad/language-types';
import type { Unsubscribe } from './types';
import { useLiveConnectionWorker } from './useLiveConnectionWorker';
import { isFatalError } from './utils/isFatalError';

export interface LiveConnectionResponseResult {
  error?: Error;
  result?: ImportResult;
  retry: () => void;
}

export interface LiveConnectionProps {
  url: string;
  proxy?: string;
  options?: RequestInit;
  source?: ImportElementSource;
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions: Record<ColIndex, TableCellType>;
  maxCellCount?: number;
  jsonPath?: string;
  delimiter?: string;
  liveQuery?: LiveQueryElement;
  useCache?: boolean;
}

export const useLiveConnectionResponse = ({
  url,
  proxy,
  source,
  options,
  useFirstRowAsHeader,
  columnTypeCoercions,
  maxCellCount,
  jsonPath,
  delimiter,
  liveQuery,
  useCache,
}: LiveConnectionProps): LiveConnectionResponseResult => {
  const [workerGen, setWorkerGen] = useState(0);
  const worker = useLiveConnectionWorker(workerGen);
  const [error, setError] = useState<Error | undefined>();
  const [result, setResult] = useState<ImportResult | undefined>();
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let unsubscribe: Unsubscribe | undefined;
    let canceled = false;
<<<<<<< HEAD:libs/editor-live-connect/src/useLiveConnectionResponse.ts
    try {
      realUnsubscribe = await worker.subscribe(
        {
          url,
          proxy,
          options,
          source,
          useFirstRowAsHeader,
          columnTypeCoercions,
          maxCellCount,
          jsonPath,
          delimiter,
          liveQuery,
          useCache,
        },
        (err, _, res) => {
          if (!canceled) {
            if (err && !isFatalError(err.message)) {
              return;
            }
            setError(err);
            if (res) {
              if (res.result?.type.kind === 'type-error') {
                setError(
                  new Error(formatError('en-US', res.result.type.errorCause))
                );
              } else if (res.result) {
                setResult({
                  ...res,
                  result: {
                    ...res.result,
                    type: hydrateType(res.result.type),
                  },
                });
              }
              if (res.loading != null) {
                setLoading(res.loading);
=======
    (async () => {
      if (worker) {
        try {
          unsubscribe = await worker.subscribe(
            {
              url,
              proxy,
              options,
              source,
              useFirstRowAsHeader,
              columnTypeCoercions,
              maxCellCount,
              jsonPath,
              delimiter,
              liveQuery,
            },
            (err, _, res) => {
              if (!canceled) {
                if (err && !isFatalError(err.message)) {
                  return;
                }
                setError(err);
                if (res) {
                  if (res.result?.type.kind === 'type-error') {
                    setError(
                      new Error(
                        formatError('en-US', res.result.type.errorCause)
                      )
                    );
                  } else if (res.result) {
                    setResult({
                      ...res,
                      result: {
                        ...res.result,
                        type: hydrateType(res.result.type),
                      },
                    });
                  }
                  if (res.loading != null) {
                    setLoading(res.loading);
                  }
                }
>>>>>>> parent of d6fba3ca7 (Feat(live conns): one live connection worker (#6077)):libs/live-connect/src/useLiveConnectionResponse.ts
              }
            }
          );
        } catch (err) {
          if (err && !isFatalError((err as Error).message)) {
            return;
          }
          console.error(err);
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
  }, [
    columnTypeCoercions,
    delimiter,
    jsonPath,
    maxCellCount,
    options,
    proxy,
    source,
    url,
    useCache,
    useFirstRowAsHeader,
    worker,
    liveQuery,
  ]);

  useEffect(() => {
    const { worker: workerWorker } = worker ?? {};
    if (!workerWorker || !(workerWorker instanceof Worker)) {
      return;
    }
    workerWorker.addEventListener('error', (ev) => {
      if (!isFatalError(ev.message)) {
        return;
      }
      console.error('Error detected on worker', ev);
      setError(new Error(ev.message));
    });
  }, [worker]);

  const retry = useCallback(() => {
    setError(undefined);
    setResult(undefined);
    setWorkerGen((gen) => gen + 1);
  }, []);

  return useMemo(
    () => ({
      error,
      result: {
        ...result,
        loading,
      },
      retry,
    }),
    [error, loading, result, retry]
  );
};
