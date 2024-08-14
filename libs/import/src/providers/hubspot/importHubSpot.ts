import { ImportOptions, ImportParams, ImportResult } from '../../types';

export const importHubspot = (
  params: ImportParams,
  options: ImportOptions
): Promise<ImportResult[]> => {
  return Promise.resolve([
    {
      rawResult: '{"hello": "world"}',
      loading: false,
    },
  ]);
};
