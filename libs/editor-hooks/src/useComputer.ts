import type { Computer } from '@decipad/computer-interfaces';
import { useNotebookState } from '@decipad/notebook-state';
import { notebooks, useRouteParams } from '@decipad/routing';
import { getDefined } from '@decipad/utils';

export const useComputer = (): Computer => {
  const notebookId =
    useRouteParams(notebooks({}).notebook)?.notebook?.id ?? 'playground';
  const notebook = useNotebookState(notebookId);
  return getDefined(notebook.computer);
};
