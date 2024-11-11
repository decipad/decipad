import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookRoute } from '@decipad/routing';

export const useIsReadOnlyPermission = (): boolean => {
  const { notebookId, aliasId } = useNotebookRoute();

<<<<<<< HEAD
  const [{ data: notebookMetadaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId, aliasId },
=======
  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
>>>>>>> main
  });

  return notebookMetaData?.getPadById?.myPermissionType === 'READ';
};
