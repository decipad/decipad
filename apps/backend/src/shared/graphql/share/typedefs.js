module.exports = ({ gql }) => gql`
  type SharedResource {
    type: String!
    id: ID!
    permission: PermissionType!
    canComment: Boolean
  }

  input ResourceInput {
    type: String!
    id: ID!
  }

  type ShareInvitation {
    email: String
  }

  type SharedWithUser {
    user: User!
    permissionType: PermissionType!
    canComment: Boolean!
  }

  type SharedWithRole {
    role: Role!
    permissionType: PermissionType!
    canComment: Boolean!
  }

  type SharedWith {
    users: [SharedWithUser!]!
    roles: [SharedWithRole!]!
    pendingInvitations: [ShareInvitation!]!
  }

  extend type Query {
    resourceSharedWith(resource: ResourceInput!): SharedWith!
    resourcesSharedWithMe(page: PageInput!, resourceType: String!): PagedResult!
  }

  extend type Mutation {
    shareWithRole(
      resource: ResourceInput!
      roleId: ID!
      permissionType: PermissionType!
      canComment: Boolean!
    ): Boolean
    shareWithUser(
      resource: ResourceInput!
      userId: ID!
      permissionType: PermissionType!
      canComment: Boolean!
    ): Boolean
    inviteToShareWithEmail(
      resource: ResourceInput!
      email: String!
      permissionType: PermissionType!
      canComment: Boolean!
      resourceName: String!
    ): Boolean
    unShareWithRole(resource: ResourceInput!, roleId: ID!): Boolean
    unShareWithUser(resource: ResourceInput!, userId: ID!): Boolean
  }
`;
