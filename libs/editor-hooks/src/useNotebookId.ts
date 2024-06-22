import { notebooks, useRouteParams } from '@decipad/routing';

const isTesting = process.env.JEST_WORKER_ID !== undefined;

const useTestNotebookId = () => 'testing';

export const useNotebookId = isTesting
  ? useTestNotebookId
  : () => useRouteParams(notebooks({}).notebook)?.notebook?.id ?? 'playground';
