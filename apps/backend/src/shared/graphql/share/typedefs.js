module.exports = ({ gql }) => gql`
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
    sharedWith(resource: ResourceInput!): SharedWith!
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
