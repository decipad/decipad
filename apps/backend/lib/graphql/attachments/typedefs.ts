import { gql } from 'apollo-server-lambda';

export default gql`
  type KeyValue {
    key: String!
    value: String!
  }

  type CreateAttachmentForm {
    url: String!
    handle: String!
    fields: [KeyValue!]!
  }

  extend type Query {
    getCreateAttachmentForm(
      padId: ID!
      fileName: String!
      fileType: String!
    ): CreateAttachmentForm!
  }

  extend type Mutation {
    attachFileToPad(handle: ID!): Boolean
  }
`;
