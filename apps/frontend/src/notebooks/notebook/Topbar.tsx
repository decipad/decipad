/* eslint-disable camelcase */
import { DocSyncEditor } from '@decipad/docsync';
import { FC, useContext, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNotebookAccessActions, useNotebookMetaActions } from '../../hooks';
import {
  NotebookMetaDataFragment,
  Publish_State,
  useClaimNotebookMutation,
  useGetNotebookMetaQuery,
} from '@decipad/graphql-client';
import { notebooks, useRouteParams, workspaces } from '@decipad/routing';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { useBackActions, useEditorUndoState } from './hooks';
import { debounce, interval } from 'rxjs';
import {
  AIModeSwitch,
  NotebookOptions,
  NotebookPath,
  NotebookPublishingPopUp,
  NotebookStatusDropdown,
  NotebookTopbar,
  TColorStatus,
  TopbarPlaceholder,
  UndoButtons,
  p13Medium,
} from '@decipad/ui';
import { noop } from '@decipad/utils';
import styled from '@emotion/styled';
import { Caret } from 'libs/ui/src/icons';
import { useStripeCollaborationRules } from '@decipad/react-utils';
import { useSession } from 'next-auth/react';
import { ClientEventsContext } from '@decipad/client-events';

const DEBOUNCE_HAS_UNPUBLISHED_CHANGES_TIME_MS = 1_000;
const SNAPSHOT_NAME = 'Published 1';

export interface TopbarProps {
  readonly notebookId: string;
  readonly docsync: DocSyncEditor | undefined;
}

export const MenuItemButton = styled.div(p13Medium, {
  cursor: 'pointer',
  userSelect: 'none',
  'div em': {
    cursor: 'pointer',
    userSelect: 'none',
  },
});

function getPublishingState(
  data?: NotebookMetaDataFragment | null
): Publish_State {
  if (data == null) {
    return 'PRIVATE';
  }

  if (data.userAllowsPublicHighlighting) {
    return 'PUBLICLY_HIGHLIGHTED';
  }

  if (data.isPublic) {
    return 'PUBLIC';
  }

  return 'PRIVATE';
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

  const [isNotebookCreated, setIsNotebookCreated] = useState(
    searchParams.get('openAiPanel') === 'true'
  );
  const isNotebookCreatedRef = useRef(false);

  const sidebarData = useNotebookMetaData((state) => ({
    isSidebarOpen: state.isSidebarOpen,
    toggleSidebarOpen: state.toggleSidebarOpen,
    toggleSidebar: state.toggleSidebar,
    hasPublished: state.hasPublished,
    component: state.sidebarComponent,
  }));

  useEffect(() => {
    if (isNotebookCreated && !isNotebookCreatedRef.current) {
      setIsNotebookCreated(false);
      if (sidebarData.component !== 'ai') {
        sidebarData.toggleSidebar('ai');
      }
      isNotebookCreatedRef.current = true;
    }
  }, [isNotebookCreated, sidebarData]);

  const [canUndo, canRedo] = useEditorUndoState(docsync);

  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const isGPTGenerated = meta.data?.getPadById?.gist === 'AI';

  const { embed: _embed } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(_embed);

  const [, claimNotebook] = useClaimNotebookMutation();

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

  const clientEvent = useContext(ClientEventsContext);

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

  const data = meta.data?.getPadById;
  const userWorkspaces = meta.data?.workspaces ?? [];

  const { status: sessionStatus } = useSession();

  const { canInvite } = useStripeCollaborationRules(
    data?.access.users,
    data?.workspace?.access?.users ?? []
  );

  const manageTeamURL = data?.workspace
    ? workspaces({})
        .workspace({
          workspaceId: data.workspace.id,
        })
        .members({}).$
    : workspaces({}).$;

  const onBack = useBackActions({
    workspace: data?.workspace,
    userWorkspaces: meta.data?.workspaces ?? [],
    isSharedNotebook: data?.myPermissionType == null,
  });

  if (!meta.data?.getPadById) {
    return <TopbarPlaceholder />;
  }

  const notebookName = data?.name ?? 'My Notebook';

  const isPremiumWorkspace = Boolean(data?.workspace?.isPremium);
  const hasPaywall = !canInvite && !isPremiumWorkspace;

  const publishingState = getPublishingState(data);

  return (
    <NotebookTopbar
      NotebookOptions={
        <NotebookOptions
          notebookId={notebookId}
          canDelete={false}
          permissionType={data?.myPermissionType}
          isArchived={Boolean(data?.archived)}
          workspaces={userWorkspaces}
          trigger={
            <MenuItemButton data-testId="notebook-actions">
              <NotebookPath concatName notebookName={notebookName} />
              <Caret variant="down" />
            </MenuItemButton>
          }
          notebookStatus={
            <NotebookStatusDropdown
              status={(data?.status ?? 'Draft') as TColorStatus}
              onChangeStatus={(s) => actions.onChangeStatus(notebookId, s)}
            />
          }
          actions={actions}
          creationDate={new Date(data?.createdAt)}
          workspaceId={data?.workspace?.id ?? ''}
          onDuplicate={(workspaceId) =>
            actions.onDuplicateNotebook(notebookId, true, workspaceId)
          }
        />
      }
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
      AiModeSwitch={
        <AIModeSwitch
          value={sidebarData.isSidebarOpen && sidebarData.component === 'ai'}
          onChange={(open) =>
            open
              ? sidebarData.toggleSidebar('ai')
              : sidebarData.toggleSidebarOpen()
          }
        />
      }
      NotebookPublishing={
        true ? (
          <div
            onClick={() =>
              sidebarData.isSidebarOpen
                ? sidebarData.toggleSidebarOpen()
                : sidebarData.toggleSidebar('publishing')
            }
          >
            Open publish
          </div>
        ) : (
          <NotebookPublishingPopUp
            isPremium={isPremiumWorkspace}
            notebookName={notebookName}
            workspaceId={data?.workspace?.id ?? ''}
            hasPaywall={hasPaywall}
            invitedUsers={data?.access.users}
            nrOfTeamMembers={data?.workspace?.membersCount}
            manageTeamURL={manageTeamURL}
            teamName={data?.workspace?.name ?? ''}
            isAdmin={data?.myPermissionType === 'ADMIN'}
            snapshots={data?.snapshots ?? []}
            notebookId={notebookId}
            publishingState={publishingState}
            hasUnpublishedChanges={hasUnpublishedChanges}
            onUpdatePublish={actions.onUpdatePublishState}
            onInvite={accessActions.onInviteByEmail}
            onChange={accessActions.onChangeAccess}
            onRemove={accessActions.onRemoveAccess}
          />
        )
      }
      access={{
        isAuthenticated: sessionStatus === 'authenticated',
        isSharedNotebook: data?.myPermissionType == null,
        hasWorkspaceAccess: data?.workspace?.myPermissionType != null,
        permissionType: data?.myPermissionType ?? undefined,
        isGPTGenerated,
      }}
      actions={{
        onBack,
        onGalleryClick: () => {
          clientEvent({
            type: 'action',
            action: 'notebook templates clicked',
          });
        },
        onToggleSidebar: () =>
          sidebarData.isSidebarOpen
            ? sidebarData.toggleSidebarOpen()
            : sidebarData.toggleSidebar('default-sidebar'),
        onTryDecipadClick: () => {
          clientEvent({
            type: 'action',
            action: 'try decipad',
          });
        },
        onClaimNotebook: () => {
          claimNotebook({ notebookId });
        },
        onDuplicateNotebook: () =>
          actions.onDuplicateNotebook(notebookId, true),

        isSidebarOpen: sidebarData.isSidebarOpen,
      }}
      authors={{
        adminName: data?.access.users.find((u) => u.permission === 'ADMIN')
          ?.user?.name,
        invitedUsers: data?.access.users ?? [],
        isWriter:
          data?.myPermissionType === 'WRITE' ||
          data?.myPermissionType === 'ADMIN',
      }}
      isEmbed={isEmbed}
      status={
        data?.archived
          ? 'Archived'
          : (data?.status as TColorStatus) ?? ('Draft' as TColorStatus)
      }
    />
  );
};

export default Topbar;
