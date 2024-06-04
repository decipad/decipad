// eslint-disable-next-line no-restricted-imports

import type { SerializedNotebookResults, SubjectEncoder } from '../types';
import { encodeBlockResult } from './encodeBlockResult';

export const encodeNotebookResults: SubjectEncoder<'results$'> = async (
  results,
  store
): Promise<SerializedNotebookResults> => {
  return {
    ...results,
    blockResults: Object.fromEntries(
      await Promise.all(
        Object.entries(results.blockResults).map(async ([key, value]) => {
          return [key, await encodeBlockResult(value, store)];
        })
      )
    ),
  };
};
