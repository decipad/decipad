/* eslint-disable no-underscore-dangle */
/* eslint-disable camelcase */
import { isFlagEnabled } from '@decipad/feature-flags';
import type {
  NotebookMetaDataFragment,
  Publish_State,
} from '@decipad/graphql-client';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { useStripeCollaborationRules } from '@decipad/react-utils';
import { workspaces } from '@decipad/routing';
import { NotebookAliases, NotebookPublishingPopUp } from '@decipad/ui';
import type { FC } from 'react';
import {
  useNotebookAccessActions,
  useNotebookMetaActions,
} from '../../../hooks';
import { usePublishedVersionState } from '../hooks';
import type { SidebarComponentProps } from './types';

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

  const publishedVersionState = usePublishedVersionState({
    notebookId,
    docsync,
  });

  const accessActions = useNotebookAccessActions();
  const [selectedTab, onChangeSelectedTab] = useNotebookMetaData((s) => [
    s.publishingTab,
    s.setPublishingTab,
  ]);

  const data = meta.data?.getPadById;

  const manageTeamURL = data?.workspace
    ? workspaces({})
        .workspace({
          workspaceId: data.workspace.id,
        })
        .members({}).$
    : workspaces({}).$;

  const { canInviteEditors, canInviteReaders } = useStripeCollaborationRules(
    data?.workspace,
    data?.access.users
  );

  if (meta.data == null || meta.data.getPadById == null) {
    return null;
  }

  const notebookName = data?.name ?? 'My Notebook';
  const isPremiumWorkspace = Boolean(data?.workspace?.isPremium);
  const allowInviting = canInviteEditors || canInviteReaders;

  const publishingState = getPublishingState(data);

  return (
    <div
      css={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        overflowY: 'auto',
      }}
    >
      <NotebookPublishingPopUp
        isPremium={isPremiumWorkspace}
        notebookName={notebookName}
        workspaceId={data?.workspace?.id ?? ''}
        hasPaywall={!allowInviting}
        invitedUsers={data?.access.users}
        nrOfTeamMembers={data?.workspace?.membersCount}
        manageTeamURL={manageTeamURL}
        teamName={data?.workspace?.name ?? ''}
        isAdmin={data?.myPermissionType === 'ADMIN'}
        snapshots={data?.snapshots ?? []}
        notebookId={notebookId}
        publishingState={publishingState}
        publishedVersionState={publishedVersionState}
        onUpdatePublish={actions.onUpdatePublishState}
        onPublish={actions.onPublishNotebook}
        onAddAlias={actions.onAddAlias}
        onUpsertAlias={actions.onUpsertAlias}
        onRemoveAlias={actions.onRemoveAlias}
        onInvite={accessActions.onInviteByEmail}
        onChange={accessActions.onChangeAccess}
        onRemove={accessActions.onRemoveAccess}
        selectedTab={selectedTab}
        allowDuplicate={data?.canPublicDuplicate ?? true}
        onChangeSelectedTab={onChangeSelectedTab}
        onUpdateAllowDuplicate={actions.onUpdateAllowDuplicate}
        canInviteReaders={canInviteReaders}
        canInviteEditors={canInviteEditors}
      />
      {isFlagEnabled('PRIVATE_LINK_ANALYTICS') && (
        <NotebookAliases
          notebookId={notebookId}
          notebookName={notebookName}
          aliases={data?.aliases ?? []}
          onRemoveAlias={actions.onRemoveAlias}
        />
      )}
    </div>
  );
};

export default Publishing;
