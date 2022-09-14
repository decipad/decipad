import tables, { allPages } from '@decipad/tables';
import { mergeUpdates } from 'yjs';

const getUpdates = async (notebookId: string): Promise<Uint8Array[]> => {
  const data = await tables();
  const updates: Uint8Array[] = [];
  for await (const docsyncUpdate of allPages(data.docsyncupdates, {
    KeyConditionExpression: 'id = :id',
    ExpressionAttributeValues: {
      ':id': notebookId,
    },
  })) {
    if (docsyncUpdate && docsyncUpdate.data) {
      console.log(docsyncUpdate.data);
      updates.push(Buffer.from(docsyncUpdate.data, 'base64'));
    }
  }

  return updates;
};

const encode = (buf: Uint8Array) => Buffer.from(buf).toString('base64');

export const getNotebookInitialState = async (
  notebookId: string
): Promise<string> => {
  return encode(mergeUpdates(await getUpdates(notebookId)));
};
