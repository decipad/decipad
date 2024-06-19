import { useEffect, useRef, useState } from 'react';
import type { PromiseOrType } from '@decipad/utils';
import { useToast } from '@decipad/toast';
import { captureException } from '@sentry/browser';

export const useResolved = <T>(p?: PromiseOrType<T>): T | undefined => {
  const [resolved, setResolved] = useState<T | undefined>();
  const latest = useRef<PromiseOrType<T> | undefined>();
  const toast = useToast();

  useEffect(() => {
    if (p == null) {
      return;
    }
    if (latest.current === p) {
      return;
    }
    latest.current = p;
    (async () => {
      if (p == null) {
        return;
      }
      try {
        const newResult = await Promise.resolve(p);
        if (latest.current === p) {
          setResolved(newResult);
        }
      } catch (err) {
        console.error(err);
        toast.error((err as Error).message ?? 'Error');
        captureException(err);
      }
    })();
  }, [p, toast]);
  return resolved;
};
