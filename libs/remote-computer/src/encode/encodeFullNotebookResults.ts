import { NotebookResults } from '@decipad/computer-interfaces';
import { SerializedNotebookResults } from '../types/serializedTypes';
import { encodeFullBlockResult } from './encodeFullBlockResult';

export const encodeFullNotebookResults = async (
  results: NotebookResults
): Promise<SerializedNotebookResults> => {
  return {
    ...results,
    blockResults: Object.fromEntries(
      await Promise.all(
        Object.entries(results.blockResults).map(async ([key, value]) => {
          return [key, await encodeFullBlockResult(value)];
        })
      )
    ),
  };
};
