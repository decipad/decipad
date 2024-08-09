import { ImportOptions, ImportParams, ImportResult } from '../../types';

export const importHubspot = (
  params: ImportParams,
  options: ImportOptions
): Promise<ImportResult[]> => {
  console.log('params: ', params);
  console.log('options: ', options);

  return Promise.resolve([
    {
      rawResult: '{"hello": "world"}',
      loading: false,
    },
  ]);
};
