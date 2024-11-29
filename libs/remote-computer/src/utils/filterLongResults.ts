import { NotebookResults } from '@decipad/computer-interfaces';
import { Result } from '..';
import { isLonger } from '@decipad/generator-utils';

type MutableNotebookResults = {
  -readonly [K in keyof NotebookResults]: {
    -readonly [T in keyof NotebookResults[K]]: NotebookResults[K][T];
  };
};

export const filterLongResult =
  (lengthLimit: number) =>
  async (results: NotebookResults): Promise<NotebookResults> => {
    const filteredResults: MutableNotebookResults = { blockResults: {} };

    for (const [id, result] of Object.entries(results.blockResults)) {
      if (
        result.type !== 'computer-result' ||
        (result.result.type.kind !== 'table' &&
          result.result.type.kind !== 'column')
      ) {
        filteredResults.blockResults[id] = result;
        continue;
      }

      if (result.result.type.kind === 'table') {
        continue;
      }

      const columnResult = result.result as Result.Result<'column'>;

      // eslint-disable-next-line no-await-in-loop
      if (await isLonger(columnResult.value(), lengthLimit)) {
        continue;
      }

      filteredResults.blockResults[id] = result;
    }

    return filteredResults;
  };
