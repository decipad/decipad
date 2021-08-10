import { gql } from 'apollo-server-lambda';

export default gql`
  enum ExternalProvider {
    googlesheets
    other
  }

  enum ExternalKeyStatus {
    NEW
    ACTIVE
    EXPIRED
    ERROR
  }

  type ExternalKey {
    id: ID!
    status: ExternalKeyStatus!
    lastError: String
    createdAt: DateTime!
    expiresAt: DateTime
    lastUsedAt: DateTime
  }

  input ExternalDataSourceCreateInput {
    name: String!
    provider: ExternalProvider!
    externalId: String!
  }

  input ExternalDataSourceUpdateInput {
    name: String
  }

  type ExternalDataSourceAccess {
    roles: [RoleAccess!]!
    users: [UserAccess!]!
  }

  type ExternalDataSource {
    id: ID!
    name: String!
    provider: ExternalProvider!
    externalId: String!
    dataPath: String!
    key: ExternalKey
    access: ExternalDataSourceAccess!
  }

  extend type Query {
    getExternalDataSource(id: ID!): ExternalDataSource!
    getExternalDataSources(page: PageInput!): PagedResult!
  }

  extend type Mutation {
    createExternalDataSource(
      dataSource: ExternalDataSourceCreateInput!
    ): ExternalDataSource

    removeExternalDataSource(id: ID!): Boolean

    updateExternalDataSource(
      id: ID!
      dataSource: ExternalDataSourceUpdateInput!
    ): ExternalDataSource

    shareExternalDataSourceWithRole(
      externalDataSourceId: ID!
      roleId: ID!
      permissionType: PermissionType!
    ): Boolean

    unshareExternalDataSourceWithRole(
      externalDataSourceId: ID!
      roleId: ID!
    ): Boolean

    shareExternalDataSourceWithUser(
      externalDataSourceId: ID!
      userId: ID!
      permissionType: PermissionType!
    ): Boolean

    unshareExternalDataSourceWithUser(
      externalDataSourceId: ID!
      userId: ID!
    ): Boolean

    shareExternalDataSourceWithEmail(
      externalDataSourceId: ID!
      email: String
      permissionType: PermissionType!
    ): Boolean
  }
`;
