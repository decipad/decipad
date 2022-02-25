import { gql } from '@apollo/client';

export const UNSHARE_NOTEBOOK_WITH_SECRET = gql`
  mutation UnshareNotebookWithSecret($id: ID!, $secret: String!) {
    unshareNotebookWithSecret(id: $id, secret: $secret)
  }
`;
