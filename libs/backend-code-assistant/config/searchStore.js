const { createInitialSearchIndexes } = require('./createinitialSearchIndexes');
const { Client } = require('@opensearch-project/opensearch');

let createdInitialIndexes = false;

const createClient = async () => {
  process.env.DECI_SEARCH_URL =
    'https://search-opensearch-domain-localdev-shmnireftiecwmqssktzxttgji.eu-west-2.es.amazonaws.com';

  process.env.DECI_SEARCH_USERNAME = 'decipaddev';
  process.env.DECI_SEARCH_PASSWORD = 'dfsdfjd$@#$wD22x';
  const client = new Client({
    node: process.env.DECI_SEARCH_URL,
    auth: {
      password: process.env.DECI_SEARCH_PASSWORD,
      username: process.env.DECI_SEARCH_USERNAME,
    },
  });
  return client;
};

exports.searchStore = async () => {
  const client = await createClient();
  if (!createdInitialIndexes) {
    await createInitialSearchIndexes(client);
    createdInitialIndexes = true;
  }

  return client;
};
