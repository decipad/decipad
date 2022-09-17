import { fetchUpdatesAsBuffer } from '@decipad/y-indexeddb';

export const getLocalNotebookUpdates = async (
  docId: string
): Promise<string> => {
  return Buffer.from(await fetchUpdatesAsBuffer(docId)).toString('base64');
};
