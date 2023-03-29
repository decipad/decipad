import { createDatabaseClient } from './createDatabaseClient';

export const pingDatabase = async (url: string) => {
  const [client, config] = createDatabaseClient(url);
  try {
    await client.raw('select 1+1 as result');
    return {
      ok: true,
      clientConfig: config,
    };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return { ok: false, clientConfig: config, error: (err as Error).message };
  }
};
