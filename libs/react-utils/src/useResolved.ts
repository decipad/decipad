import { useEffect, useMemo, useRef, useState } from 'react';
import type { PromiseOrType } from '@decipad/utils';
import { dequal } from 'dequal';

export const useResolved = <T>(p?: PromiseOrType<T>): T | undefined => {
  const [resolved, setResolved] = useState<T | undefined>(undefined);
  const promise = useMemo(
    () => (p != null && 'then' in p ? p : Promise.resolve(p)),
    [p]
  );

  const ref = useRef(p);
  if (ref.current !== p) {
    ref.current = p;
  }

  useEffect(() => {
    let canceled = false;
    if (p != null) {
      promise.then((value) => {
        if (!canceled && !dequal(value, resolved)) {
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
