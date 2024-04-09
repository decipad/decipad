import { materializeOneResult, type Result } from '@decipad/remote-computer';
import type { PromiseOrType } from '@decipad/utils';
import { useResolved } from '@decipad/react-utils';
import { useMemo } from 'react';

export const useMaterializedResult = <TResult extends Result.OneResult>(
  result: PromiseOrType<TResult> | undefined | null
): Result.OneResult | undefined =>
  useResolved<Result.OneResult>(
    useMemo(
      () => (result != null ? materializeOneResult(result) : undefined),
      [result]
    )
  );
