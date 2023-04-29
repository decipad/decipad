import { useEffect, useMemo, useState } from 'react';
import type { PromiseOrType } from '@decipad/utils';
import { isPromise } from 'util/types';

export const useResolved = <T>(p?: PromiseOrType<T>): T | undefined => {
  const [resolved, setResolved] = useState<T | undefined>(undefined);
  const promise = useMemo(() => (isPromise(p) ? p : Promise.resolve(p)), [p]);

  useEffect(() => {
    let canceled = false;
    if (p != null) {
      promise.then((value) => {
        if (!canceled && value !== resolved) {
          setResolved(value);
        }
      });
    }

    return () => {
      canceled = true;
    };
  });

  return resolved;
};
