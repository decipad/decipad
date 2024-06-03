// eslint-disable-next-line no-restricted-imports

import type { SerializedNotebookResults } from '../types';
import type { NotebookResults } from '@decipad/computer-interfaces';
import { encodeBlockResult } from './encodeBlockResult';

export const encodeNotebookResults = async (
  results: NotebookResults
): Promise<SerializedNotebookResults> => {
  return {
    ...results,
    blockResults: Object.fromEntries(
      await Promise.all(
        Object.entries(results.blockResults).map(async ([key, value]) => {
          return [key, await encodeBlockResult(value)];
        })
      )
    ),
  };
};
