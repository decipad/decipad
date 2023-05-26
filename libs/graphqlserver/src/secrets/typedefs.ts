import { gql } from 'apollo-server-lambda';

export default gql`
  input SecretInput {
    name: String!
    secret: String!
  }

  type Secret {
    name: String!
    workspace: Workspace
  }

  extend type Query {
    getWorkspaceSecrets(workspaceId: ID!): [Secret!]!
  }

  extend type Mutation {
    createSecret(workspaceId: ID!, secret: SecretInput!): Secret!
    removeSecret(secretId: ID!!): Boolean!
  }
`;
