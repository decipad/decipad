import { devtoolsExchange } from '@urql/devtools';
import { cacheExchange, offlineExchange } from '@urql/exchange-graphcache';
import { makeDefaultStorage } from '@urql/exchange-graphcache/default-storage';
import merge from 'deepmerge';
import type { Client, ClientOptions } from 'urql';
import { fetchExchange, createClient as urqlCreateClient } from 'urql';
import { graphCacheConfig } from './cacheConfig';

// Offline support might be expensive to implement. It's not production ready,
// but we can take advantage of urql to implement integration tests with Cypress.
const USE_READONLY_OFFLINE_CACHE = true;

debugger;
const storage = makeDefaultStorage({
  idbName: 'graphcache-v3', // The name of the IndexedDB database
  maxAge: 7, // The maximum age of the persisted data in days
});

const cache = USE_READONLY_OFFLINE_CACHE
  ? offlineExchange({ storage, ...graphCacheConfig })
  : cacheExchange(graphCacheConfig);

const defaultClientOpts = () => ({
  url: new URL(`/graphql`, window.location.origin).toString(),
  fetchOptions: {
    credentials: 'same-origin',
    headers: {},
  },
  suspense: true, // React Suspense
  exchanges: [devtoolsExchange, cache, fetchExchange],
});

export const clientOptions = (options: Partial<ClientOptions>): ClientOptions =>
  merge(defaultClientOpts(), options);

export const createClient = (options: Partial<ClientOptions> = {}): Client =>
  urqlCreateClient(clientOptions(options));
