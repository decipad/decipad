import { materializeResult, type Result } from '@decipad/remote-computer';
import type { PromiseOrType } from '@decipad/utils';
import { useResolved } from '@decipad/react-utils';
import { useMemo } from 'react';

export const useMaterializedResult = <TResult extends Result.AnyResult>(
  result: PromiseOrType<TResult> | undefined
): Result.Result | undefined =>
  useResolved(
    useMemo(
      () => (result != null ? materializeResult(result) : result),
      [result]
    )
  );
