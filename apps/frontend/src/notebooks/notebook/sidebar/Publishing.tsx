/* eslint-disable no-underscore-dangle */
/* eslint-disable camelcase */
import type {
  NotebookMetaDataFragment,
  Publish_State,
} from '@decipad/graphql-client';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import type {
  NotebookMetaActionsReturn,
  PublishedVersionState,
} from '@decipad/interfaces';
import {
  useNotebookMetaData,
  usePublishingStore,
} from '@decipad/react-contexts';
import { useStripeCollaborationRules } from '@decipad/react-utils';
import { workspaces } from '@decipad/routing';
import {
  cssVar,
  NotebookPublishingPopUp,
  p12Medium,
  p13Medium,
  p13Regular,
  p14Medium,
  p15Medium,
} from '@decipad/ui';
import type { FC } from 'react';
import { useCallback, useState } from 'react';
import {
  useNotebookAccessActions,
  useNotebookMetaActions,
} from '../../../hooks';
import { usePublishedVersionState } from '../hooks';
import type { SidebarComponentProps } from './types';
import { BarChart, Chat, Trash } from 'libs/ui/src/icons';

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

interface PublicLocalActionsProps {
  readonly onUpdatePublishState: NotebookMetaActionsReturn['onUpdatePublishState'];
  readonly onPublishNotebook: NotebookMetaActionsReturn['onPublishNotebook'];
}

interface PublishLocalActionsReturn {
  readonly localPublishState: Publish_State | undefined;
  readonly setLocalPublishState: (state: Publish_State | undefined) => void;

  readonly onUpdatePublish: NotebookMetaActionsReturn['onUpdatePublishState'];
  readonly onPublish: NotebookMetaActionsReturn['onPublishNotebook'];
}

//
// Locally we need to hold on before sending backend requests.
// - When the user uses the dropdown to select "public",
// they must hit the "Publish" button before we actually set anything on the backend.
//
// - So we need a little local state.
//
// @note uses 'useGetNotebookMetaQuery'.
//
function usePublishLocalActions(
  notebookId: string,
  { onPublishNotebook, onUpdatePublishState }: PublicLocalActionsProps
): PublishLocalActionsReturn {
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const publishingState = getPublishingState(meta.data?.getPadById);

  const [localPublishState, setLocalPublishState] = useState<
    Publish_State | undefined
  >(undefined);

  const onUpdatePublish = useCallback<
    NotebookMetaActionsReturn['onUpdatePublishState']
  >(
    async (id, state) => {
      if (publishingState === 'PRIVATE' && state !== 'PRIVATE') {
        // special logic.
        // We only want to update the backend AFTER the user clicks
        // "Publish" green button, so we need some frontend controls.

        setLocalPublishState(state);
        return;
      }

      setLocalPublishState(state);
      return onUpdatePublishState(id, state);
    },
    [onUpdatePublishState, publishingState]
  );

  const onPublish = useCallback<NotebookMetaActionsReturn['onPublishNotebook']>(
    async (id) => {
      if (localPublishState != null) {
        await onUpdatePublishState(id, localPublishState);
        setLocalPublishState(undefined);
      }

      return onPublishNotebook(id);
    },
    [localPublishState, onPublishNotebook, onUpdatePublishState]
  );

  return {
    localPublishState,
    setLocalPublishState,
    onUpdatePublish,
    onPublish,
  };
}

const Publishing: FC<SidebarComponentProps> = ({ notebookId, docsync }) => {
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const actions = useNotebookMetaActions();
  const localPublish = usePublishLocalActions(notebookId, {
    onUpdatePublishState: actions.onUpdatePublishState,
    onPublishNotebook: actions.onPublishNotebook,
  });
  const _publishedVersionState = usePublishedVersionState({
    notebookId,
    docsync,
  });

  const privateLinks = usePublishingStore((store) => store.privateLinks);

  const deletePrivateLink = usePublishingStore(
    (store) => store.deletePrivateLink
  );

  const publishedVersionState: PublishedVersionState =
    localPublish.localPublishState != null
      ? 'first-time-publish'
      : _publishedVersionState;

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

  const publishingState =
    localPublish.localPublishState ?? getPublishingState(data);

  console.log(data);

  return (
    // TODO: move to separate component
    <div css={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
        onUpdatePublish={localPublish.onUpdatePublish}
        onPublish={localPublish.onPublish}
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
      {privateLinks && privateLinks.length > 0 && (
        <div
          css={{
            position: 'absolute',
            width: '100%',
            top: 440,

            background: cssVar('backgroundMain'),
            borderRadius: 16,
            padding: 16,
            border: `1px solid ${cssVar('borderDefault')}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span css={[{ color: cssVar('textHeavy') }, p15Medium]}>
            Link analytics
          </span>
          <span css={[{ color: cssVar('textSubdued') }, p13Regular]}>
            Manage your created links, keep an eye on the interactions and
            insights generated
          </span>
          {privateLinks.map((link) => (
            <div
              css={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
              key={link}
            >
              <span css={[{ color: cssVar('textSubdued') }, p13Medium]}>
                {link}
              </span>
              <div css={{ display: 'flex', gap: 2 }}>
                <div
                  css={{
                    background: cssVar('backgroundDefault'),
                    borderRadius: 4,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 4,
                    gap: 4,
                  }}
                >
                  <span css={{ display: 'grid', height: 14, width: 14 }}>
                    <BarChart />
                  </span>
                  <span css={[{ color: cssVar('textDefault') }, p13Medium]}>
                    0
                  </span>
                </div>
                <div
                  css={{
                    background: cssVar('backgroundDefault'),
                    borderRadius: 4,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 4,
                    gap: 4,
                  }}
                >
                  <span css={{ display: 'grid', height: 14, width: 14 }}>
                    <Chat />
                  </span>
                  <span css={[{ color: cssVar('textDefault') }, p13Medium]}>
                    0
                  </span>
                </div>
                <div
                  css={{
                    background: cssVar('backgroundDefault'),
                    borderRadius: 4,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 4,
                    gap: 4,
                  }}
                  onClick={() => deletePrivateLink(link)}
                >
                  <span css={{ display: 'grid', height: 14, width: 14 }}>
                    <Trash />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Publishing;
