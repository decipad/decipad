module.exports = ({ gql }) => gql`
  type User {
    id: ID!
    name: String
    email: String
    avatar: String
  }

  enum PermissionType {
    READ
    WRITE
    ADMIN
  }

  type Permission {
    id: ID!
    resource: String!
    user: User!
    type: PermissionType!
  }

  type TeamUser {
    user: User!
    team: Team!
    permission: PermissionType!
  }

  type Team {
    id: ID!
    name: String!
    teamUsers: [TeamUser!]!
  }

  type Query {
    me: User
    teams: [Team!]!
  }

  input TeamInput {
    name: String!
  }

  type Mutation {
    createTeam(team: TeamInput!): Team

    inviteUserToTeam(
      teamId: ID!
      userId: ID!
      permission: PermissionType!
    ): String

    removeUserFromTeam(teamId: ID!, userId: ID!): Boolean

    removeSelfFromTeam(teamId: ID!): Boolean

    removeTeam(teamId: ID!): Boolean
  }
`;
