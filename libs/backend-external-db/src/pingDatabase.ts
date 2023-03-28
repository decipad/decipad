import { createDatabaseClient } from './createDatabaseClient';

export const pingDatabase = async (url: string) => {
  const client = createDatabaseClient(url);
  try {
    const result = await client.raw('select 1+1 as result');
    console.log('result', result);
    return true;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return 'NOT OK';
  }
};
