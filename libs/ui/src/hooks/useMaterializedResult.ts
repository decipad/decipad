import { Result, materializeResult } from '@decipad/computer';
import { useResolved } from '@decipad/react-utils';
import { useMemo } from 'react';

export const useMaterializedResult = <TResult extends Result.Result>(
  result: TResult
): TResult | undefined => {
  return useResolved(useMemo(() => materializeResult(result), [result]));
};
