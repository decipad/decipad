import { Result, materializeOneResult } from '@decipad/computer';
import { useResolved } from '@decipad/react-utils';
import { useMemo } from 'react';

export const useMaterializedResult = <TResult extends Result.OneResult>(
  result: TResult | null
): TResult | undefined => {
  return useResolved(
    useMemo(() => (result ? materializeOneResult(result) : undefined), [result])
  ) as TResult | undefined;
};
