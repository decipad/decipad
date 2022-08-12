import { Result } from '@decipad/computer';
import { isImportUrl, tryImport } from '@decipad/import';
import { useEffect, useMemo, useState } from 'react';
import { useLiveConnectionResponse } from './useLiveConnectioResponse';

export interface LiveConnectionResult {
  error?: Error;
  result?: Result.Result;
}

export const useLiveConnection = (url: string): LiveConnectionResult => {
  const { error: connectionError, response } = useLiveConnectionResponse(url);
  const provider = useMemo(() => isImportUrl(url), [url]);
  const [result, setResult] = useState<Result.Result | undefined>();
  const [error, setError] = useState<Error | undefined>();

  useEffect(() => {
    if (provider && response) {
      tryImport(provider, response)
        .then((r) => {
          setError(undefined);
          setResult(r);
        })
        .catch(setError);
    }
  }, [provider, response]);

  return { error: connectionError || error, result };
};
