import { useCallback, useEffect, useState } from 'react';
import { getNodeString } from '@udecode/plate';
import { Result } from '@decipad/computer';
import { LiveQueryElement } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { importFromUnknown } from '@decipad/import';
import { fetch } from '@decipad/fetch';
import { getDatabaseUrl } from '../utils/getDatabaseUrl';
import { errorFromFetchResult } from '../utils/errorFromFetchResult';

interface UseLiveQueryParams {
  element: LiveQueryElement;
}

type RemoteData =
  | {
      status: 'not asked';
    }
  | {
      status: 'loading';
    }
  | {
      status: 'success';
      result: Result.Result | undefined;
    }
  | {
      status: 'error';
      error: string;
    };

type UseLiveQueryResult = {
  // result?: Result.Result;
  // error?: string;
  runQuery: () => void;
} & RemoteData;

const MAX_LIVE_QUERY_RESULT_CELL_COUNT = 50_000; // fow now

export const useLiveQuery = ({
  element,
}: UseLiveQueryParams): UseLiveQueryResult => {
  const computer = useComputer();

  const databaseResult = computer.getBlockIdResult$.use(
    element.connectionBlockId
  );

  const [url, setUrl] = useState<string | undefined>(undefined);
  const [rd, setRd] = useState<RemoteData>({ status: 'not asked' });

  // getDatabaseUrl must be async because the result is async
  useEffect(() => {
    if (databaseResult?.result && !url) {
      getDatabaseUrl(databaseResult.result).then((dbUrl) => {
        if (dbUrl) {
          setUrl(dbUrl);
        }
      });
    }
  }, [databaseResult?.result, url]);

  const query = getNodeString(element.children[1]).trim();

  const runQuery = useCallback(() => {
    setRd({ status: 'loading' });
    const abort = new AbortController();
    let aborted = false;
    if (url && query) {
      fetch(url, {
        body: query,
        signal: abort.signal,
        method: 'POST',
      })
        .then(async (fetchResult) => {
          if (fetchResult.ok) {
            return importFromUnknown(computer, fetchResult, {
              maxCellCount: MAX_LIVE_QUERY_RESULT_CELL_COUNT,
            });
          }
          const error =
            (await errorFromFetchResult(fetchResult)) ??
            new Error(fetchResult.statusText);
          throw error;
        })
        .then((importResult) => {
          setRd({
            status: 'success',
            result: importResult[0]?.result,
          });
        })
        .catch((err) => {
          if (!aborted) {
            setRd({
              status: 'error',
              error: err,
            });
          }
        });
    }
    return () => {
      aborted = true;
      abort.abort();
    };
  }, [element, url, computer, query]);

  useEffect(() => {
    if (
      rd.status === 'success' &&
      rd.result != null &&
      typeof rd.result.value !== 'string'
    ) {
      computer.pushExternalDataUpdate(element.id, [[element.id, rd.result]]);
    } else {
      computer.pushExternalDataDelete(element.id);
    }
  }, [computer, element.id, rd]);

  return {
    ...rd,
    runQuery,
  };
};
