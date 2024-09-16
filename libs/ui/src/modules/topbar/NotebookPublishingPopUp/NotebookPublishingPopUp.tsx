/* eslint decipad/css-prop-named-variable: 0 */

import { useActiveTabId } from '@decipad/editor-hooks';
import {
  NotebookMetaDataFragment,
  UserAccessMetaFragment,
} from '@decipad/graphql-client';
import {
  NotebookMetaActionsReturn,
  PublishedVersionName,
  PublishedVersionState,
} from '@decipad/interfaces';
import { SidebarPublishingTab } from '@decipad/react-contexts';
import { notebooks } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { cssVar, smallScreenQuery } from '../../../primitives';
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from '../../../shared';
import { NotebookCollaborateTab } from '../NotebookCollaborateTab/NotebookCollaborateTab';
import { NotebookEmbedTab } from '../NotebookEmbedTab/NotebookEmbedTab';
import { NotebookPublishTab } from '../NotebookPublishTab/NotebookPublishTab';

/**
 * The parent div styles, this handles the position of the pop up relative to the button.
 */
const popUpStyles = css({
  padding: '16px',
  height: 'fit-content',
  borderRadius: '16px',
  width: '100%',

  [smallScreenQuery]: {
    width: '250px',
  },

  backgroundColor: cssVar('backgroundMain'),
});

/**
 * The styles for the content rendered without the need for the toggle to be activated. This is also the parent of the toggle component.
 */
const innerPopUpStyles = css({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: '16px',
});

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const groupStylesTabs = css`
  ${groupStyles};
  margin-top: 18px;
`;

export type NotebookSharingPopUpProps = Pick<
  ComponentProps<typeof NotebookCollaborateTab>,
  'onInvite' | 'onRemove' | 'onChange'
> &
  Pick<
    ComponentProps<typeof NotebookPublishTab>,
    'publishingState' | 'isPremium'
  > & {
    readonly snapshots: NotebookMetaDataFragment['snapshots'];

    readonly hasPaywall?: boolean;
    readonly invitedUsers?: UserAccessMetaFragment[] | null;
    readonly nrOfTeamMembers?: number | null;
    readonly manageTeamURL?: string;
    readonly teamName?: string;
    readonly isAdmin?: boolean;
    readonly onRestore?: () => void;

    readonly notebookId: string;
    readonly notebookName: string;
    readonly publishedVersionState: PublishedVersionState;
    readonly workspaceId: string;
    readonly allowDuplicate: boolean;

    readonly onUpdatePublish: NotebookMetaActionsReturn['onUpdatePublishState'];
    readonly onPublish: NotebookMetaActionsReturn['onPublishNotebook'];
    readonly onUpdateAllowDuplicate: NotebookMetaActionsReturn['onUpdateAllowDuplicate'];
    readonly onAddAlias: NotebookMetaActionsReturn['onAddAlias'];
    readonly onUpsertAlias: NotebookMetaActionsReturn['onUpsertAlias'];
    readonly onRemoveAlias: NotebookMetaActionsReturn['onRemoveAlias'];

    readonly selectedTab: SidebarPublishingTab;
    readonly onChangeSelectedTab: (tab: SidebarPublishingTab) => void;
    readonly canInviteReaders?: boolean;
    readonly canInviteEditors?: boolean;
  };

const SNAPSHOT_NAME = PublishedVersionName.Published;

/**
 * A component that handles the rendering of the notebook sharing pop up and the toggle logic.
 * @param link The notebook link to be rendered in the text box and copied to the clipboard on button click.
 * @returns The notebook sharing pop up.
 */
export const NotebookPublishingPopUp = ({
  snapshots,
  publishedVersionState,
  hasPaywall,
  invitedUsers,
  teamName,
  nrOfTeamMembers,
  manageTeamURL,
  workspaceId,
  isAdmin = false,
  notebookName,
  allowDuplicate,

  onPublish,

  onAddAlias,
  onUpsertAlias,
  onRemoveAlias,

  isPremium,
  publishingState,
  notebookId,
  onUpdatePublish,

  onInvite,
  onRemove,
  onChange,

  selectedTab,
  onChangeSelectedTab,
  onUpdateAllowDuplicate,
  canInviteEditors,
  canInviteReaders,
}: NotebookSharingPopUpProps): ReturnType<FC> => {
  const activeTabId = useActiveTabId();
  const buildLink = (shortName?: string) =>
    isServerSideRendering()
      ? ''
      : new URL(
          notebooks({}).notebook({
            notebook: { id: notebookId, name: shortName || notebookName },
            tab: activeTabId,
          }).$,
          window.location.origin
        ).toString();

  const embedLink = `${buildLink()}?embed=true`;

  const currentSnapshot = snapshots.find(
    (ss) => ss.snapshotName === SNAPSHOT_NAME
  );

  const isPublished = publishingState !== 'PRIVATE';

  return (
    <div css={popUpStyles} data-testid="publishing-sidebar">
      <div css={innerPopUpStyles}>
        {isAdmin && (
          <TabsRoot
            defaultValue={selectedTab}
            onValueChange={(newValue) => {
              if (['collaborators', 'publishing', 'embed'].includes(newValue)) {
                onChangeSelectedTab(newValue as SidebarPublishingTab);
              } else {
                console.warn(`invalid tab ${newValue}`);
              }
            }}
          >
            <TabsList fullWidth>
              <TabsTrigger
                testId="collaborate-tab"
                name="collaborators"
                trigger={{
                  label: 'Invite',
                  disabled: false,
                }}
              />
              <TabsTrigger
                // TODO: change ids to "share"
                testId="publish-tab"
                name="publishing"
                trigger={{
                  label: 'Share',
                  disabled: false,
                }}
              />
              <TabsTrigger
                testId="embed-tab"
                name="embed"
                trigger={{
                  label: 'Embed',
                  disabled: false,
                }}
              />
            </TabsList>
            <TabsContent name="collaborators">
              <div css={groupStylesTabs} className="notebook-collaborate-tab">
                <NotebookCollaborateTab
                  hasPaywall={hasPaywall}
                  usersWithAccess={invitedUsers}
                  nrOfTeamMembers={nrOfTeamMembers}
                  teamName={teamName}
                  manageTeamURL={manageTeamURL}
                  isAdmin={isAdmin}
                  workspaceId={workspaceId}
                  notebookId={notebookId}
                  onRemove={onRemove}
                  onInvite={onInvite}
                  onChange={onChange}
                  canInviteEditors={canInviteEditors}
                  canInviteReaders={canInviteReaders}
                />
              </div>
            </TabsContent>
            <TabsContent name="publishing">
              <div css={groupStylesTabs} className="notebook-publish-tab">
                <NotebookPublishTab
                  isPremium={isPremium}
                  notebookId={notebookId}
                  notebookName={notebookName}
                  isAdmin={isAdmin}
                  publishingState={publishingState}
                  buildLink={buildLink}
                  publishedVersionState={publishedVersionState}
                  currentSnapshot={currentSnapshot}
                  onUpdatePublish={onUpdatePublish}
                  onPublish={onPublish}
                  onAddAlias={onAddAlias}
                  onUpsertAlias={onUpsertAlias}
                  onRemoveAlias={onRemoveAlias}
                  allowDuplicate={allowDuplicate}
                  onUpdateAllowDuplicate={onUpdateAllowDuplicate}
                />
              </div>
            </TabsContent>
            <TabsContent name="embed">
              <div css={groupStylesTabs} className="notebook-embed-tab">
                <NotebookEmbedTab
                  isAdmin={isAdmin}
                  isPublished={isPublished}
                  embedLink={embedLink}
                />
              </div>
            </TabsContent>
          </TabsRoot>
        )}
        {!isAdmin && (
          <>
            <div css={groupStyles} className="notebook-not-admin-tab">
              <NotebookCollaborateTab
                notebookId={notebookId}
                workspaceId={workspaceId}
                hasPaywall={hasPaywall}
                usersWithAccess={invitedUsers}
                nrOfTeamMembers={nrOfTeamMembers}
                teamName={teamName}
                manageTeamURL={manageTeamURL}
                isAdmin={isAdmin}
                onRemove={onRemove}
                onInvite={onInvite}
                onChange={onChange}
              />
            </div>

            {publishingState !== 'PRIVATE' && (
              <div css={groupStyles} className="notebook-not-admin-tab">
                <NotebookPublishTab
                  notebookId={notebookId}
                  isAdmin={isAdmin}
                  publishingState={publishingState}
                  notebookName={notebookName}
                  buildLink={buildLink}
                  onUpsertAlias={onUpsertAlias}
                  isPremium={isPremium}
                  publishedVersionState={publishedVersionState}
                  currentSnapshot={currentSnapshot}
                  onUpdatePublish={onUpdatePublish}
                  onPublish={onPublish}
                  allowDuplicate={allowDuplicate}
                  onAddAlias={onAddAlias}
                  onRemoveAlias={onRemoveAlias}
                  onUpdateAllowDuplicate={onUpdateAllowDuplicate}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
