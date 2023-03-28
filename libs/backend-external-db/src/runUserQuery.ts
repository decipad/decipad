import knex from 'knex';

export const runUserQuery = async (_url: string, query: string) => {
  const url = new URL(_url);
  const client = knex({
    client: url.protocol,
    connection: {
      port: Number(url.port),
      user: url.username,
      password: url.password,
      database: url.pathname,
    },
  });
  let response;
  try {
    response = await client.raw(query);
  } finally {
    await client.destroy();
  }
  return response;
};
