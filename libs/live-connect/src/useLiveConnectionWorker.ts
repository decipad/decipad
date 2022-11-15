import { ImportElementSource } from '@decipad/editor-types';
import { useEffect, useState } from 'react';
import { useNotebookState } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { LiveConnectionWorker } from './types';

export const useLiveConnectionWorker = (
  source: ImportElementSource,
  url: string
): LiveConnectionWorker | undefined => {
  const { liveConnections } = useNotebookState();
  const [worker, setWorker] = useState<LiveConnectionWorker | undefined>();
  const toast = useToast();

  useEffect(() => {
    liveConnections
      .getOrCreateWorker(source, url)
      .then(setWorker)
      .catch((err: Error) => {
        toast(`Error starting worker: ${err.message}`, 'error');
      });
  }, [liveConnections, source, toast, url]);

  return worker;
};
