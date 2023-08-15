import { FC, ReactNode, useMemo } from 'react';
import {
  NotebookMetaActions,
  NotebookMetaActionsType,
} from '@decipad/react-contexts';
import {
  exportNotebook,
  exportNotebookBackups,
  useMutationResultHandler,
} from '../../../utils';
import {
  useDeleteNotebookMutation,
  useDuplicateNotebookMutation,
  useUnarchiveNotebookMutation,
  useUpdateNotebookArchiveMutation,
  useUpdateNotebookStatusMutation,
  useUpdateSectionAddNotebookMutation,
} from '@decipad/graphql-client';
import { useNavigate } from 'react-router-dom';
import { notebooks } from '@decipad/routing';

interface NotebookMetaActionsProps {
  readonly workspaceId: string;
  readonly isInArchive?: boolean;
  readonly children: ReactNode;
}

/**
 * Provides access to all required meta data mutations on a notebook.
 */
export const NotebookMetaActionsProvider: FC<NotebookMetaActionsProps> = ({
  workspaceId,
  isInArchive = false,
  children,
}) => {
  const nav = useNavigate();

  const deleteNotebook = useMutationResultHandler(
    useUpdateNotebookArchiveMutation()[1],
    'Failed to remove notebook'
  ); // soft delete
  const finalDeleteNotebook = useMutationResultHandler(
    useDeleteNotebookMutation()[1],
    'Failed to remove notebook'
  );
  const movePadToSection = useMutationResultHandler(
    useUpdateSectionAddNotebookMutation()[1],
    'Failed to move notebook to section'
  );
  const changeNotebookStatus = useMutationResultHandler(
    useUpdateNotebookStatusMutation()[1],
    'Unable to update notebook status'
  );
  const unarchiveNotebook = useMutationResultHandler(
    useUnarchiveNotebookMutation()[1],
    'Unable to move notebook back'
  );
  const duplicateNotebook = useMutationResultHandler(
    useDuplicateNotebookMutation()[1],
    'Unable to duplicate notebook'
  );

  const contextValue = useMemo<NotebookMetaActionsType>(
    () => ({
      onDeleteNotebook(id) {
        const fn = isInArchive ? finalDeleteNotebook : deleteNotebook;
        fn({ id });
      },
      onDownloadNotebook(id) {
        exportNotebook(id)();
      },
      onDownloadNotebookHistory(id) {
        exportNotebookBackups(id)();
      },
      onMoveToSection(id, secId) {
        movePadToSection({ notebookId: id, sectionId: secId });
      },
      onUnarchiveNotebook(id) {
        unarchiveNotebook({ id });
      },
      onChangeStatus(id, status) {
        changeNotebookStatus({
          id,
          status,
        });
      },
      onDuplicateNotebook(id, navigateToNotebook) {
        duplicateNotebook({
          id,
          targetWorkspace: workspaceId,
        }).then((newNotebook) => {
          if (navigateToNotebook && newNotebook) {
            nav(
              notebooks({}).notebook({ notebook: newNotebook.duplicatePad }).$
            );
          }
        });
      },
    }),
    [
      changeNotebookStatus,
      deleteNotebook,
      duplicateNotebook,
      finalDeleteNotebook,
      isInArchive,
      movePadToSection,
      nav,
      unarchiveNotebook,
      workspaceId,
    ]
  );

  return (
    <NotebookMetaActions.Provider value={contextValue}>
      {children}
    </NotebookMetaActions.Provider>
  );
};
