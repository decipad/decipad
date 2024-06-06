// eslint-disable-next-line no-restricted-imports

import type { SubjectDecoder } from '../types';
import type { NotebookResults } from '@decipad/computer-interfaces';
import { decodeBlockResult } from './decodeBlockResut';

export const decodeNotebookResults: SubjectDecoder<
  'results$' | 'results'
> = async (context, results): Promise<NotebookResults> => {
  return {
    ...results,
    blockResults: Object.fromEntries(
      await Promise.all(
        Object.entries(results.blockResults).map(async ([key, value]) => {
          return [key, await decodeBlockResult(context, value)];
        })
      )
    ),
  };
};
