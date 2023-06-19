import { gql } from 'apollo-server-lambda';

export default gql`
  enum SubscriptionStatus {
    active
    canceled
    unpaid
  }

  enum SubscriptionPaymentStatus {
    paid
    unpaid
  }

  type WorkspaceSubscription {
    id: String
    status: SubscriptionStatus
    paymentStatus: SubscriptionPaymentStatus
    paymentLink: String
    workspace: Workspace
    seats: Int
  }

  extend type Mutation {
    syncWorkspaceSeats(id: ID!): Subscription!
  }

  extend type Workspace {
    workspaceSubscription: WorkspaceSubscription
  }
`;
