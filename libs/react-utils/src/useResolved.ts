import { useEffect, useRef, useState } from 'react';
import type { PromiseOrType } from '@decipad/utils';

export const useResolved = <
  T,
  TP extends undefined | PromiseOrType<T> = undefined | PromiseOrType<T>
>(
  p: TP
): T | undefined => {
  const [state, setState] = useState<T | undefined>(undefined);
  const promiseRef = useRef<TP>();
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (p == null || promiseRef.current === p) {
      return;
    }
    promiseRef.current = p;

    Promise.resolve(p).then((value) => {
      if (promiseRef.current === p && isMounted.current) {
        setState(value as T);
      }
    });
  }, [p]);

  return state;
};
