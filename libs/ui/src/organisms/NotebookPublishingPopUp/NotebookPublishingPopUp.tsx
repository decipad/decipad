/* eslint decipad/css-prop-named-variable: 0 */

import { notebooks } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import * as Popover from '@radix-ui/react-popover';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback, useState } from 'react';
import { Button, Dot } from '../../atoms';
import {
  componentCssVars,
  cssVar,
  smallScreenQuery,
  smallShadow,
} from '../../primitives';
import {
  NotebookMetaDataFragment,
  UserAccessMetaFragment,
} from '@decipad/graphql-client';
import { useActiveTabId } from '@decipad/editor-hooks';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
import { NotebookCollaborateTab } from '../NotebookCollaborateTab/NotebookCollaborateTab';
import { NotebookPublishTab } from '../NotebookPublishTab/NotebookPublishTab';
import { NotebookEmbedTab } from '../NotebookEmbedTab/NotebookEmbedTab';
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from '../../molecules';
import { isFlagEnabled } from '@decipad/feature-flags';
import { Edit } from '../../icons';

/**
 * The parent div styles, this handles the position of the pop up relative to the button.
 */
const popUpStyles = css({
  width: '310px',
  padding: '16px',
  [smallScreenQuery]: {
    width: '250px',
  },

  backgroundColor: cssVar('backgroundMain'),
  border: '1px solid',
  borderColor: cssVar('borderDefault'),
  borderRadius: '8px',
  boxShadow: `0px 2px 16px -4px ${smallShadow.rgba}`,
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
  marginTop: '16px',
});

export type NotebookSharingPopUpProps = Pick<
  ComponentProps<typeof NotebookCollaborateTab>,
  'onInvite' | 'onRemove' | 'onChange'
> & {
  readonly snapshots: NotebookMetaDataFragment['snapshots'];
  readonly hasPaywall?: boolean;
  readonly invitedUsers?: UserAccessMetaFragment[] | null;
  readonly nrOfTeamMembers?: number;
  readonly manageTeamURL?: string;
  readonly teamName?: string;
  readonly isAdmin?: boolean;
  readonly onRestore?: () => void;

  readonly notebookId: string;
  readonly notebookName: string;
  readonly isPublished: boolean;
  readonly hasUnpublishedChanges: boolean;
  readonly workspaceId: string;

  readonly onPublish: NotebookMetaActionsReturn['onPublishNotebook'];
  readonly onUnpublish: NotebookMetaActionsReturn['onUnpublishNotebook'];
};

type TabStates = 'Collaborate' | 'Publish' | 'Embed';

const SNAPSHOT_NAME = 'Published 1';

/**
 * A component that handles the rendering of the notebook sharing pop up and the toggle logic.
 * @param link The notebook link to be rendered in the text box and copied to the clipboard on button click.
 * @returns The notebook sharing pop up.
 */
export const NotebookPublishingPopUp = ({
  snapshots,
  hasUnpublishedChanges = false,
  hasPaywall,
  invitedUsers,
  teamName,
  nrOfTeamMembers,
  manageTeamURL,
  workspaceId,
  isAdmin = false,
  notebookName,

  isPublished,
  notebookId,
  onPublish,
  onUnpublish,

  onInvite,
  onRemove,
  onChange,
}: NotebookSharingPopUpProps): ReturnType<FC> => {
  const [selectedTab, setSelectedTab] = useState<TabStates>('Collaborate');

  const [isPublishing, setIsPublishing] = useState(false);

  const selectTab = (tab: TabStates) => {
    setSelectedTab(tab);
  };

  const onToggleShareMenu = useCallback(
    (open: boolean) => {
      if (open) {
        setSelectedTab(hasUnpublishedChanges ? 'Publish' : 'Collaborate');
      }
      setShareMenuOpen(open);
    },
    [hasUnpublishedChanges]
  );

  const [shareMenuOpen, setShareMenuOpen] = useState(false);

  const activeTabId = useActiveTabId();

  const link = isServerSideRendering()
    ? ''
    : new URL(
        notebooks({}).notebook(
          isFlagEnabled('TABS')
            ? {
                notebook: { id: notebookId, name: notebookName },
                tab: activeTabId,
              }
            : {
                notebook: { id: notebookId, name: notebookName },
              }
        ).$,
        window.location.origin
      ).toString();

  const embedLink = `${link}?embed=true`;

  const toggleMenuOpen = useCallback(() => {
    setShareMenuOpen(!shareMenuOpen);
  }, [shareMenuOpen]);

  const currentSnapshot = snapshots.find(
    (ss) => ss.snapshotName === SNAPSHOT_NAME
  );

  const popoverDiv = (
    <div css={popUpStyles}>
      <div css={innerPopUpStyles}>
        {isAdmin && (
          <TabsRoot defaultValue={selectedTab}>
            <TabsList fullWidth>
              <TabsTrigger
                testId="collaborate-tab"
                name="Collaborate"
                trigger={{
                  label: 'Collaborate',
                  onClick: () => selectTab('Collaborate'),
                  disabled: false,
                  selected: selectedTab === 'Collaborate',
                }}
              />
              <TabsTrigger
                testId="publish-tab"
                name="Publish"
                trigger={{
                  label: 'Publish',
                  onClick: () => selectTab('Publish'),
                  disabled: false,
                  selected: selectedTab === 'Publish',
                }}
              />
              <TabsTrigger
                testId="embed-tab"
                name="Embed"
                trigger={{
                  label: 'Embed',
                  onClick: () => selectTab('Embed'),
                  disabled: false,
                  selected: selectedTab === 'Embed',
                }}
              />
            </TabsList>
            <TabsContent name="Collaborate">
              <div css={groupStyles} className="notebook-collaborate-tab">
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
                />
              </div>
            </TabsContent>
            <TabsContent name="Publish">
              <div css={groupStyles} className="notebook-publish-tab">
                <NotebookPublishTab
                  notebookId={notebookId}
                  isAdmin={isAdmin}
                  isPublished={isPublished}
                  link={link}
                  hasUnpublishedChanges={hasUnpublishedChanges}
                  currentSnapshot={currentSnapshot}
                  isPublishing={isPublishing}
                  setIsPublishing={setIsPublishing}
                  onPublish={onPublish}
                  onUnpublish={onUnpublish}
                  setShareMenuOpen={setShareMenuOpen}
                />
              </div>
            </TabsContent>
            <TabsContent name="Embed">
              <div css={groupStyles} className="notebook-embed-tab">
                <NotebookEmbedTab
                  isAdmin={isAdmin}
                  isPublished={isPublished}
                  embedLink={embedLink}
                  setShareMenuOpen={setShareMenuOpen}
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
            <div css={groupStyles} className="notebook-not-admin-tab">
              <NotebookPublishTab
                notebookId={notebookId}
                isAdmin={isAdmin}
                isPublished={isPublished}
                link={link}
                hasUnpublishedChanges={hasUnpublishedChanges}
                currentSnapshot={currentSnapshot}
                isPublishing={isPublishing}
                setIsPublishing={setIsPublishing}
                onPublish={onPublish}
                onUnpublish={onUnpublish}
                setShareMenuOpen={setShareMenuOpen}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <Popover.Root
      defaultOpen
      open={shareMenuOpen}
      onOpenChange={onToggleShareMenu}
    >
      <Popover.Trigger asChild>
        {isPublished && hasUnpublishedChanges && !isPublishing && isAdmin ? (
          <Button
            type="primaryBrand"
            onClick={toggleMenuOpen}
            testId="publish-button"
          >
            <span
              css={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              data-testId="publish-notification"
            >
              <Dot size={8} noBorder position="relative" />
              Share
            </span>
          </Button>
        ) : (
          <div css={{ position: 'relative', display: 'flex', gap: '4px' }}>
            <div
              css={{
                width: '32px',
                position: 'relative',
                borderTopLeftRadius: '6px',
                borderBottomLeftRadius: '6px',
                backgroundColor: componentCssVars(
                  'ButtonPrimaryDefaultBackground'
                ),
                '&::before, &::after': {
                  content: '""',
                  position: 'absolute',
                  right: '-12px',
                  width: '12px',
                  height: '8px',
                  backgroundColor: 'transparent',
                },
                '&::before': {
                  top: 0,
                  borderTopLeftRadius: '8px',
                  boxShadow: `-8px 0px 0px 0 ${componentCssVars(
                    'ButtonPrimaryDefaultBackground'
                  )}`,
                },
                '&::after': {
                  bottom: 0,
                  borderBottomLeftRadius: '8px',
                  boxShadow: `-8px 0px 0px 0 ${componentCssVars(
                    'ButtonPrimaryDefaultBackground'
                  )}`,
                },
                svg: {
                  width: '16px',
                  height: '16px',
                },
              }}
            >
              <Edit />
            </div>
            <Button
              type="primaryBrand"
              onClick={toggleMenuOpen}
              testId="publish-button"
            >
              Share
            </Button>
          </div>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content style={{ zIndex: '100' }} sideOffset={15}>
          {popoverDiv}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};
