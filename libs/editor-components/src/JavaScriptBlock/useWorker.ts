import { SafeJs } from '@decipad_org/safejs';
import { useEffect } from 'react';

const workerPool = new Map<string, SafeJs>();

/**
 * Use to register a worker with an ID, used to avoid creating extra threads.
 */
export function useWorker(
  id: string,
  [msgCallback, errorCallback, initOptions]: ConstructorParameters<
    typeof SafeJs
  >
): SafeJs {
  // Clean up the worker when component unmounts.
  useEffect(() => {
    return () => {
      const worker = workerPool.get(id);
      if (worker) {
        worker.kill();
      }
      workerPool.delete(id);
    };
  }, [id]);

  if (workerPool.has(id)) {
    return workerPool.get(id)!;
  }
  const newWorker = new SafeJs(msgCallback, errorCallback, initOptions);
  workerPool.set(id, newWorker);
  return newWorker;
}
