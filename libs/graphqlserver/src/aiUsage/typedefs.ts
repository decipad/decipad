import { gql } from 'apollo-server-lambda';

export default gql`
  type AiUsage {
    id: ID!
    promptTokensUsed: Int!
    completionTokensUsed: Int!
    quotaLimit: Int!
    aiModel: String!
  }

  extend type User {
    aiUsage: AiUsage
  }
`;
