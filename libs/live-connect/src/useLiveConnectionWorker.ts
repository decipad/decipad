import { useEffect, useRef, useState } from 'react';
import { createWorker } from './createWorker';
import { LiveConnectionWorker } from './types';

export const useLiveConnectionWorker = (): LiveConnectionWorker | undefined => {
  const workerRef = useRef<LiveConnectionWorker>();
  const [worker, setWorker] = useState<LiveConnectionWorker | undefined>();

  useEffect(() => {
    if (!workerRef.current) {
      (async () => {
        const w = await createWorker();
        workerRef.current = w;
        setWorker(w);
      })();
    }
    return () => {
      const w = workerRef.current;
      if (w) {
        workerRef.current = undefined;
        setWorker(undefined);
        w.terminate();
      }
    };
  }, []);

  return worker;
};
