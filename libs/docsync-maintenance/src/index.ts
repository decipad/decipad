import { maybeBackup } from './backup';
import { compact } from './compact';

/* eslint-disable no-console */
export const notebookMaintenance = async (notebookId: string) => {
  await maybeBackup(notebookId);
  await compact(notebookId);
};
