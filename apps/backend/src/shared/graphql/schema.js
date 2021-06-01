'use strict';

const resolvers = require('./resolvers');
const typedefs = require('./typedefs');

function createSchema({ gql, makeExecutableSchema }) {
  return makeExecutableSchema({
    typeDefs: typedefs({ gql }),
    resolvers,
  });
}

module.exports = createSchema;
