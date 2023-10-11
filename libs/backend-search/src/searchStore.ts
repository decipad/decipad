import { search } from '@nasa-gcn/architect-functions-search';
import { Client } from '@opensearch-project/opensearch';
import { createInitialSearchIndexes } from './createInitialSearchIndexes';

let createdInitialIndexes = false;

export const searchStore = async (): Promise<Client> => {
  const client = await search();
  if (!createdInitialIndexes) {
    await createInitialSearchIndexes(client);
    createdInitialIndexes = true;
  }

  return client;
};
