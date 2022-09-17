import { fetchUpdatesAsBuffer } from '@decipad/y-indexeddb';

export const getLocalNotebookUpdates = async (
  docId: string
): Promise<string | undefined> => {
  const updates = await fetchUpdatesAsBuffer(docId);
  return updates ? Buffer.from(updates).toString('base64') : undefined;
};
