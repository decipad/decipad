import { gql, useMutation } from '@apollo/client';

export const SHARE_PAD_WITH_EMAIL = gql`
  mutation SharePadWithEmail(
    $id: ID!
    $email: String!
    $permissionType: PermissionType!
    $canComment: Boolean!
  ) {
    sharePadWithEmail(
      id: $id
      email: $email
      permissionType: $permissionType
      canComment: $canComment
    )
  }
`;

export const useSharePadWithEmail = () =>
  useMutation<any, any>(SHARE_PAD_WITH_EMAIL, {
    refetchQueries: [],
    awaitRefetchQueries: true,
  });
