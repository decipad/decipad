import { request } from '../../http/request';
import type { Provider } from '../types';

import {
  DeciType,
  computeBackendSingleton,
} from '../../../../compute-backend-js/src';
import { Result } from '@decipad/language-interfaces';
import { N } from '@decipad/number';

const { computeBackend } = computeBackendSingleton;

export const csv: Provider = {
  name: 'csv',
  matchUrl: () => true, // not used
  async import(params) {
    if (params.provider !== 'csv') {
      throw new Error('Should only have CSV provider here');
    }

    const response = await request(params.url, false, params);
    const textBody = response.body;
    if (typeof textBody !== 'string') {
      throw new Error('Expected string body');
    }

    const res = computeBackend.inject_csv(textBody, 'csv');

    const tableResult: Result.Result = {
      value: res.map((r) => {
        return async function* wasmGen(start = 0, end = Infinity) {
          const results = computeBackend.get_slice(
            r.result_id,
            BigInt(start),
            end === Infinity ? -1n : BigInt(end)
          );

          for (const x of results!) {
            yield N(x);
          }
        };
      }) satisfies Result.Result<'table'>['value'],
      type: {
        kind: 'table',
        indexName: res[0].result_id,
        columnNames: res.map((r) => r.result_id),

        columnTypes: res.map((r) => {
          switch (r.result_type) {
            case DeciType.Number:
              return {
                kind: 'number',
              };
            default:
              return {
                kind: 'string',
              };
          }
        }),
      } satisfies Result.Result<'table'>['type'],
    };

    return [
      {
        result: tableResult,
        rawResult: textBody,
        loading: false,
      },
    ];
  },
};
