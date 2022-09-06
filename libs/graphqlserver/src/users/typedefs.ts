import { gql } from 'apollo-server-lambda';

export default gql`
  input UserInput {
    name: String
  }

  type UserAccess {
    user: User!
    permission: PermissionType!
    canComment: Boolean!
  }

  input GoalFulfilmentInput {
    goalName: String
  }

  extend type User {
    fulfilledGoals: [String!]!
  }

  extend type Query {
    self: User
  }

  extend type Mutation {
    updateSelf(props: UserInput!): User!
    fulfilGoal(props: GoalFulfilmentInput!): Boolean! ## returns false if already fulfilled
  }
`;
