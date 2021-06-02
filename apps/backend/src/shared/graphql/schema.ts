import {
  gql,
  makeExecutableSchema,
} from 'apollo-server-lambda';

import resolvers from './resolvers';
import typedefs from './typedefs';

export default function createSchema() {
  return makeExecutableSchema({
    typeDefs: typedefs({ gql }),
    resolvers,
  });
}
