const { search } = require('@nasa-gcn/architect-functions-search');
const { createInitialSearchIndexes } = require('./createinitialSearchIndexes');

let createdInitialIndexes = false;

export const isLocalDev = () => {
  const url = process.env.DECI_APP_URL_BASE;
  return (
    url == null ||
    url.startsWith('http://localhost') ||
    url.startsWith('http://127.0.0.1')
  );
};

const createClient = async () => {
  if (isLocalDev()) {
    process.env.DECI_SEARCH_URL =
      'https://search-opensearch-domain-localdev-shmnireftiecwmqssktzxttgji.eu-west-2.es.amazonaws.com';

    process.env.DECI_SEARCH_USERNAME = 'decipaddev';
    process.env.DECI_SEARCH_PASSWORD = 'dfsdfjd$@#$wD22x';
  }
  return search();
};

export const searchStore = async () => {
  const client = await createClient();
  try {
    if (!createdInitialIndexes) {
      await createInitialSearchIndexes(client);
      createdInitialIndexes = true;
    }
  } catch (err) {
    if (!err.message.toLowerCase().includes('already exists')) {
      throw err;
    } else {
      createdInitialIndexes = true;
    }
  }

  return client;
};
