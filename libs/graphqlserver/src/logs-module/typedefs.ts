import { gql } from 'apollo-server-lambda';

export default gql`
  input LogInput {
    resource: String!
    content: [String!]!
  }

  extend type Mutation {
    createLogs(input: LogInput!): Boolean
  }
`;
