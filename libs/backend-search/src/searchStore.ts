import { search } from '@nasa-gcn/architect-functions-search';
import { Client } from '@opensearch-project/opensearch/.';
import { indexNames } from './config';

export const searchStore = async (): Promise<Client> => {
  const store = (await search()) as Client;
  await store.indices.create({
    index: indexNames.notebookTemplates,
    body: {
      mappings: {
        properties: {
          embeddings_vector: {
            type: 'dense_vector',
            dims: 1536,
            similarity: 'l2_norm',
            index: true,
            index_options: {
              type: 'hnsw',
              m: 16,
              ef_construction: 100,
            },
          },
        },
      },
    },
  });

  return store;
};
