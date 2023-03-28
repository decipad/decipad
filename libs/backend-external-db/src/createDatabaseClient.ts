import knex from 'knex';
import type { Knex } from 'knex';
import Boom from '@hapi/boom';

const supportedClients = new Set(['sqlite']);

const driverForClient: Record<string, string> = {
  sqlite: 'better-sqlite3',
};

export const createDatabaseClient = (_url: string) => {
  let url: URL;
  try {
    url = new URL(_url);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    throw Boom.notAcceptable(`Invalid connection URL: ${JSON.stringify(_url)}`);
  }
  const client = url.protocol.replaceAll(':', '');
  if (!supportedClients.has(client)) {
    throw Boom.notAcceptable(
      `We don't support databases of type ${JSON.stringify(client)}`
    );
  }
  const clientConfig: Knex.Config = {
    client: driverForClient[client] ?? client,
    debug: true,
    connection: {
      user: url.username,
      password: url.password,
      port: client !== 'sqlite' ? undefined : Number(url.port),
      database: client !== 'sqlite' ? url.pathname : undefined,
      filename: client === 'sqlite' ? `/${url.pathname}` : undefined,
    },
  };
  console.log('knex client config', clientConfig);
  return knex(clientConfig);
};
