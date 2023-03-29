import { useCallback, useEffect, useMemo, useState } from 'react';
import { getNodeString } from '@udecode/plate';
import { Result } from '@decipad/computer';
import { LiveQueryElement } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { importFromUnknown } from '@decipad/import';
import { fetch } from '@decipad/fetch';
import { getDatabaseUrl } from '../utils/getDatabaseUrl';

interface UseLiveQueryParams {
  element: LiveQueryElement;
}

interface UseLiveQueryResult {
  result?: Result.Result;
  error?: string;
  retry: () => void;
}

const MAX_LIVE_QUERY_RESULT_CELL_COUNT = 50_000; // fow now

export const useLiveQuery = ({
  element,
}: UseLiveQueryParams): UseLiveQueryResult => {
  const computer = useComputer();

  const databaseResult = computer.getBlockIdResult$.use(
    element.connectionBlockId
  );
  const url = useMemo(
    () => databaseResult?.result && getDatabaseUrl(databaseResult.result),
    [databaseResult]
  );

  const [generation, setGeneration] = useState(0n);
  const [fetchError, setFetchError] = useState<Error | undefined>();
  const [result, setResult] = useState<Result.Result | undefined>();

  useEffect(() => {
    const body = getNodeString(element.children[1]);
    const abort = new AbortController();
    if (url) {
      fetch(url, {
        body,
        signal: abort.signal,
      })
        .then((fetchResult) => {
          return importFromUnknown(computer, fetchResult, {
            maxCellCount: MAX_LIVE_QUERY_RESULT_CELL_COUNT,
          });
        })
        .then((importResult) => setResult(importResult[0]?.result))
        .catch(setFetchError);
    }
    return () => {
      abort.abort();
    };
  }, [element, url, generation, computer]);

  return {
    error: databaseResult?.error?.message ?? fetchError?.message,
    retry: useCallback(() => {
      setGeneration((g) => g + 1n);
    }, []),
    result,
  };
};
