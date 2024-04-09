import { useEffect, useState } from 'react';
import { Result, materializeOneResult } from '@decipad/remote-computer';

export const useMaterializedOneResult = <TResult extends Result.OneResult>(
  result: TResult | null | undefined
): TResult | undefined => {
  const [materializedResult, setMaterializedResult] = useState<
    Result.OneResult | undefined
  >();
  useEffect(() => {
    let canceled = false;
    (async () => {
      if (result != null) {
        const newResult = await materializeOneResult(result);
        if (!canceled) {
          console.log('setting materialized result', newResult);
          setMaterializedResult(newResult);
        }
      }
    })();

    return () => {
      canceled = true;
    };
  }, [result]);
  return materializedResult as TResult | undefined;
};
