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

  type Subscription {
    id: String
    status: SubscriptionStatus
    paymentStatus: SubscriptionPaymentStatus
    workspace: Workspace
  }
`;
