import { createDatabaseClient } from './createDatabaseClient';

export const pingDatabase = async (url: string) => {
  const [client, config] = createDatabaseClient(url);
  try {
    await client.raw('select 1+1 as result');
    return {
      type: 'dbconn' as const,
      ok: true,
      clientConfig: config,
    };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return {
      type: 'dbconn',
      ok: false,
      clientConfig: config,
      error: (err as Error).message,
    };
  } finally {
    await client.destroy();
  }
};
