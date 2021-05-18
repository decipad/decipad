module.exports = ({ gql }) => gql`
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
    sharedWith(resource: Resource!): SharedWith!!
  }

  extend type Mutation {
    shareWithRole(resource: Resource!, roleId: ID!, permissionTypes: [PermissionType!]!): Boolean
    shareWithUser(resource: Resource!, userId: ID!, permissionTypes: [PermissionType!]!): Boolean
    unShareWithRole(resource: Resource!, roleId: ID!): Boolean
    unShareWithUser(resource: Resource!, userId: ID!): Boolean
  }
`;
