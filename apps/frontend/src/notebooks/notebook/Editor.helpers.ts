import {
  EditorNotebookFragment,
  useRenameNotebookMutation,
} from '@decipad/graphql-client';
import { useCurrentWorkspaceStore } from '@decipad/react-contexts';
import { isServerSideRendering } from '@decipad/support';
import { useCallback, useEffect, useState } from 'react';
import { useTabNavigate } from './hooks';

export function useSetWorkspaceQuota(
  workspace: EditorNotebookFragment['workspace']
) {
  const { setCurrentWorkspaceInfo } = useCurrentWorkspaceStore();

  useEffect(() => {
    if (!workspace) return;

    setCurrentWorkspaceInfo({
      id: workspace?.id,
      isPremium: Boolean(workspace?.isPremium),
      plan: workspace?.plan || undefined,
      quotaLimit: workspace?.workspaceExecutedQuery?.quotaLimit,
      queryCount: workspace?.workspaceExecutedQuery?.queryCount,
    });
  }, [workspace, setCurrentWorkspaceInfo]);
}

export function useNotebookTitleChange(
  notebookId: string,
  notebookTitle?: string
) {
  const [currentTitle, setCurrentTitle] = useState<string | undefined>(
    notebookTitle
  );
  const [, renameNotebook] = useRenameNotebookMutation();
  const { changeNotebookTitle } = useTabNavigate(false);

  const onNotebookTitleChange = useCallback(
    (newName?: string) => {
      if (newName != null && !isServerSideRendering()) {
        const nameTrimmed = newName.trim();

        if (notebookTitle?.trim() === nameTrimmed) {
          return;
        }

        renameNotebook({
          id: notebookId,
          name: nameTrimmed,
        });

        console.log('new title', nameTrimmed);
        changeNotebookTitle(nameTrimmed);
        setCurrentTitle(nameTrimmed);
      }
    },
    [
      changeNotebookTitle,
      notebookId,
      notebookTitle,
      renameNotebook,
      setCurrentTitle,
    ]
  );

  return { onNotebookTitleChange, currentTitle };
}
