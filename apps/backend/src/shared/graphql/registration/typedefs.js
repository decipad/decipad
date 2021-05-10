module.exports = ({ gql }) => gql`
  type Mutation {
    createUserViaMagicLink(email: String!): String
  }
`;
