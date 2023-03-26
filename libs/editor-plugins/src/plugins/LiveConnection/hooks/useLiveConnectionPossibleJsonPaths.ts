import { useContext, useEffect, useMemo, useState } from 'react';
import { ImportResult } from '@decipad/import';
import { LiveConnectionResultContext } from '../contexts/LiveConnectionResultContext';
import { jsonPathsFromObject } from '../utils/jsonPathsFromObject';

export const useLiveConnectionPossibleJsonPaths = (): string[] => {
  const resultInContext = useContext(LiveConnectionResultContext);
  const [result, setResult] = useState<ImportResult | undefined>();

  useEffect(() => {
    const sub = resultInContext.subscribe(setResult);
    return () => sub.unsubscribe();
  }, [resultInContext]);

  return useMemo(
    () =>
      result?.rawResult && typeof result.rawResult === 'object'
        ? jsonPathsFromObject(result?.rawResult)
        : [],
    [result?.rawResult]
  );
};
