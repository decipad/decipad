import { gql, useMutation } from '@apollo/client';

export const SHARE_PAD_WITH_SECRET = gql`
  mutation SharePadWithSecret(
    $id: ID!
    $permissionType: PermissionType!
    $canComment: Boolean!
  ) {
    sharePadWithSecret(
      id: $id
      permissionType: $permissionType
      canComment: $canComment
    )
  }
`;

export const useSharePadWithSecret = () =>
  useMutation<any, any>(SHARE_PAD_WITH_SECRET, {
    refetchQueries: [],
    awaitRefetchQueries: true,
  });
