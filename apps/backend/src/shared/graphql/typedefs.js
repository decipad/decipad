module.exports = ({ gql }) => gql`

  type User {
    id: ID!
    name: String
    email: String
    avatar: String
  }

  enum PermissionType {
    READ,
    WRITE,
    ADMIN
  }

  type Permission {
    id: ID!
    resource String!
    user: User!
    type: PermissionType!
  }

  type Team {
    id: ID!
    name: String!
    users: [User!]!
  }

  type Query {
    me: User
    teams: [Team!]!
  }

  input TeamInput {
    id: ID!
    name: String!
  }

  type Mutation {
    createTeam(team: TeamInput!): Team
  }
`;
