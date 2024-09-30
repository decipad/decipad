import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookRoute } from '@decipad/routing';

export const useIsReadOnlyPermission = (): boolean => {
  const { notebookId, aliasId } = useNotebookRoute();

  const [{ data: notebookMetadaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId, aliasId },
  });

  return notebookMetadaData?.getPadById?.myPermissionType === 'READ';
};
