import { search } from '@nasa-gcn/architect-functions-search';
import { Client } from '@opensearch-project/opensearch/.';
import { indexNames } from './config';
import { debug } from './debug';

let createdInitialIndexes = false;

export const searchStore = async (): Promise<Client> => {
  const store = (await search()) as Client;
  try {
    if (!createdInitialIndexes) {
      await store.indices.create({
        index: indexNames.notebookTemplates,
        body: {
          settings: {
            index: {
              knn: true,
            },
          },
          mappings: {
            properties: {
              embeddings_vector: {
                type: 'knn_vector',
                dimension: 1536,
              },
            },
          },
        },
      });
      createdInitialIndexes = true;
    }
  } catch (err) {
    if (!(err as Error).message.toLowerCase().includes('already exists')) {
      debug('Error caught while creating an index', err);
      throw err;
    } else {
      createdInitialIndexes = true;
    }
  }

  return store;
};
