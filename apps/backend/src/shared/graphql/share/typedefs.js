module.exports = ({ gql }) => gql`
  type SharedResource {
    type: String!
    id: ID!
    permissions: [PermissionType!]!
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
    permissionTypes: [PermissionType!]!
  }

  type SharedWithRole {
    role: Role!
    permissionTypes: [PermissionType!]!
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
      permissionTypes: [PermissionType!]!
    ): Boolean
    shareWithUser(
      resource: ResourceInput!
      userId: ID!
      permissionTypes: [PermissionType!]!
    ): Boolean
    inviteToShareWithEmail(
      resource: ResourceInput!
      email: String!
      permissionTypes: [PermissionType!]!
    ): Boolean
    unShareWithRole(resource: ResourceInput!, roleId: ID!): Boolean
    unShareWithUser(resource: ResourceInput!, userId: ID!): Boolean
  }
`;
