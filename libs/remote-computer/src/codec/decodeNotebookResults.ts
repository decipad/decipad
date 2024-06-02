// eslint-disable-next-line no-restricted-imports

import type { SerializedNotebookResults } from '../types';
import type { NotebookResults } from '@decipad/computer-interfaces';
import { decodeBlockResult } from './decodeBlockResut';

export const decodeNotebookResults = async (
  results: SerializedNotebookResults
): Promise<NotebookResults> => {
  return {
    ...results,
    blockResults: Object.fromEntries(
      await Promise.all(
        Object.entries(results.blockResults).map(async ([key, value]) => {
          return [key, await decodeBlockResult(value)];
        })
      )
    ),
  };
};
