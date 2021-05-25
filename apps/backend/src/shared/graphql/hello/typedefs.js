module.exports = ({ gql }) => gql`
  extend type Query {
    hello: String
  }

  type Subscription {
    hello: String
  }
`;
