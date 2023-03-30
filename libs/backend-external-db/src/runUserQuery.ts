import Boom from '@hapi/boom';
import { Knex } from 'knex';
import { createDatabaseClient } from './createDatabaseClient';

const parseResponse = (resp: unknown, clientConfig: Knex.Config): unknown => {
  if (clientConfig.client === 'pg') {
    if (resp && typeof resp === 'object' && 'rows' in resp) {
      return resp.rows;
    }
  }
  return resp;
};

export const runUserQuery = async (url: string, query: string) => {
  const [client, clientConfig] = createDatabaseClient(url);
  let response;
  try {
    response = await client.raw(query);
  } catch (err) {
    throw Boom.badData((err as Error).message);
  } finally {
    await client.destroy();
  }
  return parseResponse(response, clientConfig);
};
