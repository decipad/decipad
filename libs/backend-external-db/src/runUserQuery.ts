import { createDatabaseClient } from './createDatabaseClient';

export const runUserQuery = async (url: string, query: string) => {
  const [client] = createDatabaseClient(url);
  let response;
  try {
    response = await client.raw(query);
  } finally {
    await client.destroy();
  }
  return response;
};
