import { gql } from 'apollo-server-lambda';

export default gql`
  type AiUsage {
    id: ID!
    promptTokensUsed: Int!
    completionTokensUsed: Int!
    quotaLimit: Int!
    aiModel: String
  }

  extend type User {
    # An array because we can use various AI Models
    aiUsage: [AiUsage]!
  }

  extend type Workspace {
    # An array because we can use various AI Models
    aiUsage: [AiUsage]!
  }
`;
