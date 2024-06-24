// eslint-disable-next-line no-restricted-imports

import type { NotebookResults } from '@decipad/computer-interfaces';
import type { SerializedNotebookResults } from '../types/serializedTypes';
import { decodeFullBlockResult } from './decodeFullBlockResult';

export const decodeFullNotebookResults = async (
  results: SerializedNotebookResults
): Promise<NotebookResults> => {
  return {
    ...results,
    blockResults: Object.fromEntries(
      await Promise.all(
        Object.entries(results.blockResults).map(async ([key, value]) => {
          return [key, await decodeFullBlockResult(value)];
        })
      )
    ),
  };
};
