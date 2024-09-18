import { BigQuery } from '@google-cloud/bigquery';
import { DatabaseClient, DatabaseClientConfig } from './types';
import { noop } from '@decipad/utils';

export const createBigQueryClient = (
  url: URL
): [DatabaseClient, DatabaseClientConfig] => {
  const clientConfig = {
    apiKey: url.password,
    projectId: url.username,
  };
  const client = new BigQuery(clientConfig);
  const wrappedClient = {
    raw: async (query: string) => {
      const [, , result] = await client.query(query, { autoPaginate: false });
      if (!result) {
        throw new Error('BigQuery error: no result');
      }
      if (result?.errors?.length) {
        throw new Error(`BigQuery error: ${result.errors[0].message}`);
      }
      return result.rows?.map(({ f }) => f);
    },
    destroy: noop, // nothing to do here
  };

  return [wrappedClient, { connection: clientConfig }];
};
