import { ImportOptions, ImportParams, ImportResult } from '../../types';

/* eslint-disable @typescript-eslint/no-unused-vars */
export const importHubspot = (
  _params: ImportParams,
  _options: ImportOptions
): Promise<ImportResult[]> => {
  return Promise.resolve([
    {
      rawResult: '{"hello": "world"}',
      loading: false,
    },
  ]);
};
