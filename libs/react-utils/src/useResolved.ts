import { useEffect, useState } from 'react';

export const useResolved = <T>(p?: Promise<T>): T | undefined => {
  const [resolved, setResolved] = useState<T | undefined>(undefined);

  useEffect(() => {
    let canceled = false;
    if (p != null) {
      p.then((value) => {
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
