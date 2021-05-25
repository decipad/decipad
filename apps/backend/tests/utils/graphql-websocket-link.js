import { ApolloLink, Observable } from '@apollo/client/core';
import { print, GraphQLError } from 'graphql';
import { createClient, ClientOptions, Client } from 'graphql-ws';

function createLink(webSocketImpl) {
  const client = createClient({
    url: 'ws://localhost:3333/graphql',
    webSocketImpl,
    keepAlive: 10000,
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
            console.error(err);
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

            return observer.error(
              new Error(err.map(({ message }) => message).join(', '))
            );
          },
        }
      );
    });
  });
}

export default createLink;
