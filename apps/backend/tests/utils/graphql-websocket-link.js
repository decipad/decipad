import { ApolloLink, Observable } from '@apollo/client/core';
import { print, GraphQLError } from 'graphql';
import { createClient, ClientOptions, Client } from 'graphql-ws';

class WebSocketLink extends ApolloLink {
  client;

  constructor(options) {
    super();
    this.client = createClient(options);
  }

  request(operation) {
    console.log('REQUEST', operation);
    return new Observable((sink) => {
      return this.client.subscribe(
        { ...operation, query: print(operation.query) },
        {
          next: sink.next.bind(sink),
          complete: sink.complete.bind(sink),
          error: (err) => {
            if (err instanceof Error) {
              return sink.error(err);
            }

            if (err instanceof CloseEvent) {
              return sink.error(
                // reason will be available on clean closes
                new Error(
                  `Socket closed with event ${err.code} ${err.reason || ''}`
                )
              );
            }

            return sink.error(
              new Error(err.map(({ message }) => message).join(', '))
            );
          },
        }
      );
    });
  }
}

function createLink(webSocketImpl) {
  return new WebSocketLink({
    url: 'ws://localhost:3333/graphql',
    webSocketImpl,
    keepAlive: 30000,
  });
}

export default createLink;
