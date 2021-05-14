module.exports = ({ gql }) => gql`
  input RoleInput {
    name: String!
    workspace_id: ID!
    permission: PermissionType!
  }

  type Role {
    id: ID!
    name: String!
    workspace: Workspace!
    permission: PermissionType!
    users: [User!]!
  }

  extend type Mutation {
    createRole(role: RoleInput): Role
  }
`;
