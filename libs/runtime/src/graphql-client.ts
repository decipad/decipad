import {
  ApolloClient,
  ApolloLink,
  InMemoryCache,
  split,
  HttpLink,
  NormalizedCacheObject,
} from '@apollo/client';
import { getMainDefinition } from '@apollo/client/utilities';
import { Observable } from '@apollo/client/core';
import { createClient, ClientOptions as WsClientOptions } from 'graphql-ws';
import { print } from 'graphql';
import { setContext } from '@apollo/client/link/context';

export function createGraphqlClient(
  wsClientOptions: WsClientOptions
): ApolloClient<NormalizedCacheObject> {
  const authLink = createAuthLink();
  const httpLink = createHttpLink();
  const wsLink = createWebsocketLink(wsClientOptions);

  const splitLink = split(
    ({ query }) => {
      const definition = getMainDefinition(query);
      return (
        definition.kind === 'OperationDefinition' &&
        definition.operation === 'subscription'
      );
    },
    wsLink,
    httpLink
  );

  return new ApolloClient<NormalizedCacheObject>({
    link: authLink.concat(splitLink),
    cache: new InMemoryCache(),
  });
}

function createAuthLink(): ApolloLink {
  return setContext((_, { headers }) => {
    return {
      headers: {
        ...headers,
        authorization: token ? `Bearer ${token}` : '',
      },
    };
  });
}

function createHttpLink(): ApolloLink {
  const graphqlUrl = `${
    process.env.DECI_APP_URL_BASE
      ? process.env.DECI_APP_URL_BASE
      : 'http://localhost:3333'
  }/graphql`;
  return new HttpLink({
    uri: graphqlUrl,
  });
}

function createWebsocketLink(clientOptions: WsClientOptions): ApolloLink {
  const client = createClient({
    ...clientOptions,
    url: 'ws://localhost:3333/graphql',
  });

  return new ApolloLink((operation) => {
    return new Observable((observer) => {
      client.subscribe(
        { ...operation, query: print(operation.query) },
        {
          next(payload) {
            observer.next(payload);
          },
          complete() {
            observer.complete();
          },
          error(err) {
            console.trace(err);
            if (err instanceof Error) {
              return observer.error(err);
            }

            if (err instanceof CloseEvent) {
              return observer.error(
                // reason will be available on clean closes
                new Error(
                  `Socket closed with event ${err.code} ${err.reason || ''}`
                )
              );
            }

            return observer.error(err);
          },
        }
      );
    });
  });
}
