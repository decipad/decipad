import { search } from '@nasa-gcn/architect-functions-search';

const indexes = ['notebook-templates'];

export const removeAllLocalSearchIndexes = async () => {
  const store = await search();
  for (const indexName of indexes) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await store.indices.delete({
        index: indexName,
      });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`Error removing index${indexName}:`, err);
    }
  }
};
