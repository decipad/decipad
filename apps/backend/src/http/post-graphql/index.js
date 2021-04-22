const { ApolloServer, gql } = require('apollo-server-lambda');
const createGraphqlHandler = require('@architect/shared/graphql');

exports.handler = createGraphqlHandler({ ApolloServer, gql });
