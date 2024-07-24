import { notebooks, useRouteParams } from '@decipad/routing';

export const useNotebookRouterId = (): string => {
  const {
    notebook: { id: notebookId },
  } = useRouteParams(notebooks({}).notebook);

  return notebookId;
};
