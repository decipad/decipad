import { gql } from 'apollo-server-lambda';

export default gql`
  input SectionInput {
    name: String
    color: String
  }

  type Section {
    id: ID!
    name: String!
    color: String!
    pads: [Pad!]
    workspace: Workspace!
    createdAt: DateTime
  }

  extend type Query {
    getSectionById(id: ID!): Section
    sections(workspaceId: ID!): [Section!]!
  }

  extend type Mutation {
    createSection(workspaceId: ID!, section: SectionInput!): Section!
    updateSection(id: ID!, section: SectionInput!): Section!
    removeSection(id: ID!): Boolean!
    addPadToSection(id: ID!, pad: PadInput!): Boolean!
    removePadFromSection(id: ID!, pad: PadInput!): Boolean!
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
