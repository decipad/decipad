import 'graphql';
import {
  ApolloServer,
  gql,
  makeExecutableSchema,
} from 'apollo-server-lambda';
import createGraphqlHandler from '@architect/shared/graphql';

export const handler = createGraphqlHandler({
  ApolloServer,
  gql,
  makeExecutableSchema,
});
