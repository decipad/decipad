/* eslint-disable no-underscore-dangle */
import { devtoolsExchange } from '@urql/devtools';
import { cacheExchange } from '@urql/exchange-graphcache';
import { FC, ReactNode, useMemo } from 'react';
import {
  ClientOptions,
  Provider as UrqlProvider,
  createClient,
  ssrExchange as createSsrExchange,
  fetchExchange,
} from 'urql';
import { graphCacheConfig } from '../cacheConfig';

const isServerSide = typeof window === 'undefined';

type SSRData =
  | NonNullable<Parameters<typeof createSsrExchange>[0]>['initialState']
  | undefined;

type WindowWithSSRData = typeof globalThis['window'] & {
  __URQL_DATA__: SSRData;
};

const ssrExchange = createSsrExchange({
  isClient: !isServerSide,
  initialState: !isServerSide
    ? (window as WindowWithSSRData).__URQL_DATA__
    : undefined,
});

const defaultClientOpts = () => {
  return {
    url: new URL(`/graphql`, window.location.origin).toString(),
    fetchOptions: {
      credentials: 'same-origin',
      headers: {},
    },
    requestPolicy: 'cache-and-network',
    suspense: true, // React Suspense
    exchanges: [
      devtoolsExchange,
      cacheExchange(graphCacheConfig),
      ssrExchange,
      fetchExchange,
    ],
  };
};

interface GraphqlProviderProps {
  readonly children: ReactNode;
}

export const GraphqlProvider: FC<GraphqlProviderProps> = ({ children }) => {
  const client = useMemo(
    () => createClient(defaultClientOpts() as ClientOptions),
    []
  );
  return <UrqlProvider value={client}>{children}</UrqlProvider>;
};
