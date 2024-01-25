import { DocSyncEditor } from '@decipad/docsync';
import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNotebookAccessActions, useNotebookMetaActions } from '../../hooks';
import {
  useClaimNotebookMutation,
  useGetNotebookMetaQuery,
  useGetWorkspacesQuery,
} from '@decipad/graphql-client';
import { notebooks, useRouteParams, workspaces } from '@decipad/routing';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { useEditorUndoState } from './hooks';
import { debounce, interval } from 'rxjs';
import { NotebookTopbar, TopbarPlaceholder, UndoButtons } from '@decipad/ui';
import { noop } from '@decipad/utils';

const DEBOUNCE_HAS_UNPUBLISHED_CHANGES_TIME_MS = 1_000;
const SNAPSHOT_NAME = 'Published 1';

export interface TopbarProps {
  readonly notebookId: string;
  readonly docsync: DocSyncEditor | undefined;
}

/**
 * Entire Topbar Wrapper.
 *
 * Responsible for loading topbar dependencies, and all its elements.
 */
const Topbar: FC<TopbarProps> = ({ notebookId, docsync }) => {
  const [searchParams] = useSearchParams();

  const actions = useNotebookMetaActions();
  const accessActions = useNotebookAccessActions();

  const [result] = useGetWorkspacesQuery();
  const { data: workspaceData } = result;
  const [isNotebookCreated, setIsNotebookCreated] = useState(
    searchParams.get('openAiPanel') === 'true'
  );
  const isNotebookCreatedRef = useRef(false);

  const allWorkspaces = useMemo(
    () =>
      workspaceData?.workspaces?.map((workspace) => ({
        ...workspace,
        href: workspaces({}).workspace({
          workspaceId: workspace.id,
        }).$,
      })) ?? [],
    [workspaceData?.workspaces]
  );

  const sidebarData = useNotebookMetaData((state) => ({
    sidebarOpen: state.sidebarOpen,
    toggleSidebar: state.toggleSidebar,
    hasPublished: state.hasPublished,
  }));

  const aiModeData = useNotebookMetaData((state) => ({
    aiMode: state.aiMode,
    toggleAiMode: state.toggleAIMode,
  }));

  useEffect(() => {
    if (isNotebookCreated && !isNotebookCreatedRef.current) {
      setIsNotebookCreated(false);
      if (!aiModeData.aiMode) {
        aiModeData.toggleAiMode();
      }
      isNotebookCreatedRef.current = true;
    }
  }, [isNotebookCreated, aiModeData]);

  const [canUndo, canRedo] = useEditorUndoState(docsync);

  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const isGPTGenerated = meta.data?.getPadById?.gist === 'AI';

  const permission = meta.data?.getPadById?.myPermissionType;

  const { embed: _embed } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(_embed);

  const [, claimNotebook] = useClaimNotebookMutation();

  /**
   * Edge case. We default to a closed sidebar,
   * so that in read mode we don't get any jumps on the sidebar.
   *
   * This is only a problem IF its the users first time writing on the platform
   * Where we must toggle their sidebar open by default
   */
  useEffect(() => {
    switch (permission) {
      case 'ADMIN':
      case 'WRITE': {
        const { name } = useNotebookMetaData.persist.getOptions();
        if (!name) return;
        const hasStorage = localStorage.getItem(name) != null;
        if (!hasStorage) {
          sidebarData.toggleSidebar();
        }
        break;
      }
      default: {
        if (sidebarData.sidebarOpen) {
          sidebarData.toggleSidebar();
        }
      }
    }

    if (!useNotebookMetaData.persist.hasHydrated()) {
      useNotebookMetaData.persist.rehydrate();
    }
  }, [permission, sidebarData]);

  const [snapshotVersion, setSnapshotVersion] = useState<string | undefined>(
    undefined
  );
  useEffect(() => {
    setSnapshotVersion((version) => {
      if (version) return;
      return (
        meta.data?.getPadById?.snapshots.find(
          (s) => s.snapshotName === SNAPSHOT_NAME
        )?.version ?? undefined
      );
    });
  }, [meta.data?.getPadById?.snapshots]);

  useEffect(() => {
    const sub = sidebarData.hasPublished.subscribe(() => {
      setHasUnpublishedChanges(false);
      setSnapshotVersion(docsync?.getVersionChecksum());
    });
    return () => {
      sub.unsubscribe();
    };
  }, [docsync, sidebarData.hasPublished]);

  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);

  useEffect(() => {
    if (!meta.data?.getPadById?.isPublic || !docsync || !snapshotVersion)
      return;
    if (!docsync.isLoadedLocally || !docsync.isLoadedRemotely) return;

    setHasUnpublishedChanges(!docsync.equals(snapshotVersion));
  }, [docsync, snapshotVersion, meta.data?.getPadById?.isPublic]);

  useEffect(() => {
    const debouncedSub = docsync?.events.pipe(
      debounce(() => interval(DEBOUNCE_HAS_UNPUBLISHED_CHANGES_TIME_MS))
    );

    const sub = debouncedSub?.subscribe(() => {
      if (
        meta.data?.getPadById?.isPublic &&
        !(snapshotVersion && docsync?.equals(snapshotVersion))
      ) {
        setHasUnpublishedChanges(true);
      }
    });

    return () => {
      sub?.unsubscribe();
    };
  }, [
    docsync,
    docsync?.events,
    snapshotVersion,
    meta.data?.getPadById?.isPublic,
  ]);

  if (!meta.data?.getPadById) {
    return <TopbarPlaceholder />;
  }

  return (
    <NotebookTopbar
      permissionType={permission}
      hasUnpublishedChanges={hasUnpublishedChanges}
      notebookMeta={meta.data?.getPadById}
      userWorkspaces={allWorkspaces}
      notebookMetaActions={actions}
      notebookAccessActions={accessActions}
      isNewNotebook={false}
      onClearAll={() => {}}
      isEmbed={isEmbed}
      sidebarOpen={sidebarData.sidebarOpen}
      toggleSidebar={sidebarData.toggleSidebar}
      aiMode={aiModeData.aiMode}
      toggleAIMode={aiModeData.toggleAiMode}
      isGPTGenerated={isGPTGenerated}
      onClaimNotebook={() => {
        claimNotebook({ notebookId }).then(() => {
          window.location.reload();
        });
      }}
      UndoButtons={
        <UndoButtons
          canUndo={canUndo}
          canRedo={canRedo}
          isEmbed={isEmbed}
          onRedo={() => docsync?.undoManager?.redo() || noop}
          onUndo={() => docsync?.undoManager?.undo() || noop}
          onRevertChanges={() => docsync?.clearAll()}
        />
      }
    />
  );
};

export default Topbar;
