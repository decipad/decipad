import type { Computer } from '@decipad/computer-interfaces';
import { useNotebookState } from '@decipad/notebook-state';
import { getDefined } from '@decipad/utils';
import { useNotebookId } from './useNotebookId';

export const useComputer = (): Computer => {
  const notebookId = useNotebookId();
  const notebook = useNotebookState(notebookId);
  return getDefined(notebook.computer);
};
