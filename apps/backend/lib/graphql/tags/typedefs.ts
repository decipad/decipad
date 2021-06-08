import { gql } from 'apollo-server-lambda';

export default gql`
  extend type Query {
    tags: [string!]!
    padsByTag(workspaceId: ID!, tag: string!, page: PageInput!): PagedPadResult!
  }

  extend type Mutation {
    addTagToPad(padId: ID!, tag: string!): Boolean
    removeTagFromPad(padId: ID!, tag: string!): Boolean
  }

  extend type Pad {
    tags: [string!]!
  }
`;
