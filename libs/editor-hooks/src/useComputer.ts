import type { Computer } from '@decipad/computer-interfaces';
import { useNotebookState } from '@decipad/notebook-state';
import { getDefined, isTesting } from '@decipad/utils';

const useTestNotebookId = () => 'testing';

const useNotebookId = isTesting()
  ? useTestNotebookId
  : () => {
      const notebookId = 'playground';
      if (typeof window.location !== 'undefined') {
        const { pathname } = window.location;
        if (pathname) {
          const notebookName = pathname.match(/\/n\/([^/]+)/)?.[1];
          if (notebookName) {
            const parts = decodeURIComponent(notebookName).split(':');
            if (parts.length === 1) {
              return parts[0];
            }
            return parts.slice(1).join(':') || notebookId;
          }
        }
      }
      return notebookId;
    };

export const useComputer = (myNotebookId?: string): Computer => {
  const notebookId = useNotebookId();
  const effectiveId = myNotebookId ?? notebookId;
  const notebook = useNotebookState(effectiveId);
  return getDefined(notebook.computer);
};
