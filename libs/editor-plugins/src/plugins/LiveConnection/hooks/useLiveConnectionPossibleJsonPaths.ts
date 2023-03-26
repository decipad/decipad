import { useEffect, useMemo, useState } from 'react';
import { ImportResult } from '@decipad/import';
import { getDefined } from '@decipad/utils';
import { jsonPathsFromObject } from '../utils/jsonPathsFromObject';
import { useLiveConnectionResult } from '../contexts/LiveConnectionResultContext';

export const useLiveConnectionPossibleJsonPaths = (): string[] => {
  const result$ = useLiveConnectionResult();
  const [result, setResult] = useState<ImportResult | undefined>();

  useEffect(() => {
    const sub = getDefined(result$).subscribe(setResult);
    return () => sub.unsubscribe();
  }, [result$]);

  console.log('result', result);

  return useMemo(
    () =>
      result?.rawResult && typeof result.rawResult === 'object'
        ? jsonPathsFromObject(result?.rawResult)
        : [],
    [result?.rawResult]
  );
};
