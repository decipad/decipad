/* eslint-disable camelcase */
import { FC, useEffect, useState } from 'react';
import { SidebarComponentProps } from './types';
import { NotebookPublishingPopUp } from '@decipad/ui';
import {
  NotebookMetaDataFragment,
  Publish_State,
  useGetNotebookMetaQuery,
} from '@decipad/graphql-client';
import { useStripeCollaborationRules } from '@decipad/react-utils';
import { workspaces } from '@decipad/routing';
import {
  useNotebookAccessActions,
  useNotebookMetaActions,
} from '../../../hooks';

const SNAPSHOT_NAME = 'Published 1';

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

const Publishing: FC<SidebarComponentProps> = ({ notebookId, docsync }) => {
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const actions = useNotebookMetaActions();
  const accessActions = useNotebookAccessActions();

  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);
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

  const data = meta.data?.getPadById;

  const manageTeamURL = data?.workspace
    ? workspaces({})
        .workspace({
          workspaceId: data.workspace.id,
        })
        .members({}).$
    : workspaces({}).$;

  const { canInvite } = useStripeCollaborationRules(
    data?.access.users,
    data?.workspace?.access?.users ?? []
  );

  useEffect(() => {
    if (!meta.data?.getPadById?.isPublic || !docsync || !snapshotVersion)
      return;
    if (!docsync.isLoadedLocally || !docsync.isLoadedRemotely) return;

    setHasUnpublishedChanges(!docsync.equals(snapshotVersion));
  }, [docsync, snapshotVersion, meta.data?.getPadById?.isPublic]);

  if (meta.data == null || meta.data.getPadById == null) {
    return null;
  }

  const notebookName = data?.name ?? 'My Notebook';
  const isPremiumWorkspace = Boolean(data?.workspace?.isPremium);
  const hasPaywall = !canInvite && !isPremiumWorkspace;
  const publishingState = getPublishingState(data);

  return (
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
  );
};

export default Publishing;
