module.exports = ({ gql }) => gql`
  input RoleInput {
    name: String!
    workspace_id: ID!
    permission: Permission!
  }

  type Role {
    id: ID!
    name: String!
    workspace: Workspace!
    permission: Permission!
    users: [User!]!
  }

  extend type Mutation {
    createRole(role: RoleInput): Role
  }
`;
