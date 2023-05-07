import Boom from '@hapi/boom';
import { Knex } from 'knex';
import { createDatabaseClient } from './createDatabaseClient';
import { rowsToColumns } from './rowsToColumns';

export interface Range {
  start: number;
  end: number;
}

const isCompleteRange = (range: Range): boolean =>
  range.start === 0 && range.end === Infinity;

const parseResponse = (resp: unknown, clientConfig: Knex.Config): unknown => {
  switch (clientConfig.client) {
    case 'pg':
      if (resp && typeof resp === 'object' && 'rows' in resp) {
        return resp.rows;
      }
      break;
    case 'mysql':
      if (Array.isArray(resp) && resp.length) {
        return rowsToColumns(resp[0]);
      }
      return resp;
  }
  return resp;
};

const rangeReply = (resp: unknown, range: Range) => {
  if (isCompleteRange(range)) {
    return resp;
  }
  if (Array.isArray(resp)) {
    return resp.slice(range.start, range.end);
  }
  // eslint-disable-next-line no-console
  console.error(resp);
  throw new Error(`Unexpected on-array return of type ${typeof resp}`);
};

export const runUserQuery = async (
  url: string,
  query: string,
  range: Range
) => {
  const [client, clientConfig] = createDatabaseClient(url);
  let response;
  try {
    response = await client.raw(query);
  } catch (err) {
    throw Boom.badData((err as Error).message);
  } finally {
    await client.destroy();
  }
  return rangeReply(parseResponse(response, clientConfig), range);
};
