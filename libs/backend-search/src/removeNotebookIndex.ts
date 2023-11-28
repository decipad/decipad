import { searchStore } from './searchStore';
import { debug } from './debug';
import { indexNames } from './config';

export const removeNotebookIndex = async (
  notebookId: string
): Promise<void> => {
  const store = await searchStore();

  try {
    await store.delete({ id: notebookId, index: indexNames.notebookTemplates });
  } catch (err) {
    debug('Error removing notebook index %j', err);
    throw err;
  }
};
