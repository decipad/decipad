import { request } from '../../http/request';
import type { Provider } from '../types';

// eslint-disable-next-line import/no-relative-packages, camelcase
import { another_parse_csv } from '../../../../compute-backend-js/src/wasm/compute_backend';
import { importFromUnknownJson } from '../../importFromUnknownJson';

export const csv: Provider = {
  name: 'csv',
  matchUrl: () => true, // not used
  async import(params, options) {
    if (params.provider !== 'csv') {
      throw new Error('Should only have CSV provider here');
    }

    const response = await request(params.url, false, params);
    const textBody = response.body;
    if (typeof textBody !== 'string') {
      throw new Error('Expected string body');
    }

    const parsedCsv = another_parse_csv(textBody);

    const importedCsv = await importFromUnknownJson(
      params.computer,
      parsedCsv,
      { ...options, doNotTryExpressionNumbersParse: true }
    );

    return [
      {
        result: importedCsv,
        rawResult: textBody,
        loading: false,
      },
    ];
  },
};
