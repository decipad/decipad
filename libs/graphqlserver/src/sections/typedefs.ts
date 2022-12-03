import { gql } from 'apollo-server-lambda';

export default gql`
  input SectionInput {
    name: String
  }

  type Section {
    id: ID!
    name: String!
    workspace: Workspace
    createdAt: DateTime
  }

  extend type Query {
    getSectionById(id: ID!): Section
  }

  extend type Mutation {
    createSection(workspaceId: ID!, section: SectionInput!): Section!
    updateSection(id: ID!, section: SectionInput!): Section!
    removeSection(id: ID!): Boolean
  }

  type SectionChanges {
    added: [Section!]!
    removed: [ID!]!
    updated: [Section!]!
  }

  extend type Subscription {
    sectionsChanged(workspaceId: ID!): SectionChanges!
  }
`;
