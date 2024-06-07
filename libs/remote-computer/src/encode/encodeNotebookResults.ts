// eslint-disable-next-line no-restricted-imports

import type { SerializedNotebookResults } from '../types/serializedTypes';
import { encodeBlockResult } from './encodeBlockResult';
import type { SubjectEncoder } from '../types/types';

export const encodeNotebookResults: SubjectEncoder<
  'results$' | 'results'
> = async (
  results,
  store,
  subscriptionId
): Promise<SerializedNotebookResults> => {
  return {
    ...results,
    subscriptionId,
    blockResults: Object.fromEntries(
      await Promise.all(
        Object.entries(results.blockResults).map(async ([key, value]) => {
          return [key, await encodeBlockResult(value, store)];
        })
      )
    ),
  };
};
