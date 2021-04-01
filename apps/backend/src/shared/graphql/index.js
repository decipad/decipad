let arc = require('@architect/functions');
let { ApolloServer, gql } = require('apollo-server-lambda');

let typeDefs = gql`
  type Query {
    hello: String
  }
`;

let resolvers = {
  Query: {
    hello: () => 'Hello world!',
  },
};

let server = new ApolloServer({ typeDefs, resolvers });
let handler = server.createHandler();

function createHandler() {
  return (event, context, callback) => {
    event.httpMethod = event.httpMethod
      ? event.httpMethod
      : event.requestContext.http.method;

    event.path = event.requestContext.http.path;
    handler(event, context, callback);
  };
}

module.exports = createHandler;
