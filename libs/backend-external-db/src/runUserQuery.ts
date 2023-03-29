import Boom from '@hapi/boom';
import { createDatabaseClient } from './createDatabaseClient';

export const runUserQuery = async (url: string, query: string) => {
  const [client] = createDatabaseClient(url);
  let response;
  try {
    response = await client.raw(query);
  } catch (err) {
    throw Boom.badData((err as Error).message);
  } finally {
    await client.destroy();
  }
  return response;
};
