import { useEffect, useState } from 'react';
import { CodeRunner } from './types';

export const useCodeRunner = (
  notebookId: string,
  vars: Record<string, string>
): CodeRunner => {
  const [runner] = useState(new CodeRunner(notebookId, vars));

  useEffect(() => {
    return () => {
      runner.deinit();
    };
  }, [runner]);

  return runner;
};
