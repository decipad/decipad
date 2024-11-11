import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookRoute } from '@decipad/routing';

export const useIsReadOnlyPermission = (): boolean => {
  const { notebookId, aliasId } = useNotebookRoute();

  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId, aliasId },
  });

  return notebookMetaData?.getPadById?.myPermissionType === 'READ';
};
