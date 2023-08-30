/* eslint-disable prefer-destructuring */
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useDeleteNotebookMutation,
  useDuplicateNotebookMutation,
  useMoveNotebookMutation,
  useUnarchiveNotebookMutation,
  useUpdateNotebookArchiveMutation,
  useUpdateNotebookStatusMutation,
  useUpdateSectionAddNotebookMutation,
} from '@decipad/graphql-client';
import { notebooks, workspaces } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import {
  exportNotebook,
  exportNotebookBackups,
  useMutationResultHandler,
} from '../utils';

interface NotebookMetaActionsReturn {
  onDeleteNotebook: (notebookId: string, showToast?: true) => void;
  onUnarchiveNotebook: (notebookId: string, showToast?: true) => void;

  onDownloadNotebook: (notebookId: string) => void;
  onDownloadNotebookHistory: (notebookId: string) => void;

  onMoveToSection: (notebookId: string, sectionId: string) => void;
  onMoveToWorkspace: (notebookId: string, workspaceId: string) => void;

  onChangeStatus: (notebookId: string, status: string) => void;

  onDuplicateNotebook: (
    notebookId: string,
    navigateToNotebook?: true
  ) => Promise<boolean>;
}

export function useNotebookMetaActions(): NotebookMetaActionsReturn {
  const nav = useNavigate();
  const toast = useToast();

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
  const moveNotebook = useMutationResultHandler(
    useMoveNotebookMutation()[1],
    'Unable to move notebook to workspace'
  );
  const duplicateNotebook = useDuplicateNotebookMutation()[1];

  const onDeleteNotebook = useCallback<
    NotebookMetaActionsReturn['onDeleteNotebook']
  >(
    (notebookId, showToast) => {
      // TODO: What to do with this.
      const isInArchive = false;
      const fn = isInArchive ? finalDeleteNotebook : deleteNotebook;

      // REFACTOR: Into helper function
      const pathname = window.location.pathname;
      if (
        isInArchive &&
        pathname.length > 3 &&
        pathname.slice(0, 3) === '/n/'
      ) {
        nav(workspaces({}).workspace.template);
      }

      fn({ id: notebookId }).then(() => {
        if (!showToast) return;

        if (isInArchive) {
          toast('Successfully deleted notebook.', 'info');
          // We are in the notebook.
        } else {
          toast('Successfully archived notebook.', 'info');
        }
      });
    },
    [deleteNotebook, finalDeleteNotebook, nav, toast]
  );

  const onDownloadNotebook = useCallback<
    NotebookMetaActionsReturn['onDownloadNotebook']
  >((notebookId) => {
    exportNotebook(notebookId)();
  }, []);

  const onDownloadNotebookHistory = useCallback<
    NotebookMetaActionsReturn['onDownloadNotebookHistory']
  >((notebookId) => {
    exportNotebookBackups(notebookId)();
  }, []);

  const onMoveToSection = useCallback<
    NotebookMetaActionsReturn['onMoveToSection']
  >(
    (notebookId, sectionId) => {
      movePadToSection({ notebookId, sectionId });
    },
    [movePadToSection]
  );

  const onMoveToWorkspace = useCallback<
    NotebookMetaActionsReturn['onMoveToWorkspace']
  >(
    (notebookId, workspaceId) => {
      moveNotebook({ id: notebookId, workspaceId });
    },
    [moveNotebook]
  );

  const onUnarchiveNotebook = useCallback<
    NotebookMetaActionsReturn['onUnarchiveNotebook']
  >(
    (notebookId, showToast) => {
      unarchiveNotebook({ id: notebookId }).then(() => {
        if (showToast) {
          toast('Sucessfully unarchived notebook', 'info');
        }
      });
    },
    [toast, unarchiveNotebook]
  );

  const onChangeStatus = useCallback<
    NotebookMetaActionsReturn['onChangeStatus']
  >(
    (notebookId, status) => {
      changeNotebookStatus({
        id: notebookId,
        status,
      });
    },
    [changeNotebookStatus]
  );

  const onDuplicateNotebook = useCallback<
    NotebookMetaActionsReturn['onDuplicateNotebook']
  >(
    async (notebookId, navigateToNotebook) => {
      const res = await duplicateNotebook({
        id: notebookId,
        targetWorkspace: '',
      });

      if (res.error || !res.data?.duplicatePad) {
        toast('Unable to duplicate notebook.', 'error');
        return false;
      }

      if (navigateToNotebook && res.data?.duplicatePad) {
        nav(notebooks({}).notebook({ notebook: res.data.duplicatePad }).$);
      }

      return true;
    },
    [duplicateNotebook, nav, toast]
  );

  return {
    onDeleteNotebook,
    onUnarchiveNotebook,
    onDownloadNotebook,
    onDownloadNotebookHistory,
    onMoveToSection,
    onMoveToWorkspace,
    onChangeStatus,
    onDuplicateNotebook,
  };
}
