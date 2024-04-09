import type { Result } from '@decipad/remote-computer';
import { materializeResult } from '@decipad/remote-computer';
import { useEffect, useState } from 'react';

export const useMaterializedResult = <TResult extends Result.AnyResult>(
  result: TResult | undefined
): Result.Result | undefined => {
  const [materializedResult, setMaterializedResult] = useState<
    Result.Result | undefined
  >();
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (result != null) {
        const newResult = await materializeResult(result);
        if (!canceled) {
          setMaterializedResult(newResult);
        }
      }
    })();

    return () => {
      canceled = true;
    };
  }, [result]);
  return materializedResult;
};
