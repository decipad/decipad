import { useEffect, useState } from 'react';
import type { PromiseOrType } from '@decipad/utils';

export const useResolved = <T>(p?: PromiseOrType<T>): T | undefined => {
  const [resolved, setResolved] = useState<T | undefined>(undefined);

  useEffect(() => {
    let canceled = false;
    if (p != null) {
      Promise.resolve(p).then((value) => {
        if (!canceled) {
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
