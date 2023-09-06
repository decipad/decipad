/* eslint decipad/css-prop-named-variable: 0 */

import { notebooks } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import * as Popover from '@radix-ui/react-popover';
import { FC, useCallback, useState } from 'react';
import { Button, Dot, TabButton } from '../../atoms';
import { NotebookAvatar } from '../../molecules';
import {
  cssVar,
  p13Regular,
  smallScreenQuery,
  smallShadow,
} from '../../primitives';
import { NotebookCollaborateTab } from '../NotebookCollaborateTab/NotebookCollaborateTab';
import { Tabs } from '../../molecules/Tabs/Tabs';
import { NotebookPublishTab } from '../NotebookPublishTab/NotebookPublishTab';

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
});

const horizontalGroupStyles = css(groupStyles, { flexDirection: 'row' });

const titleAndToggleStyles = css(horizontalGroupStyles, {
  justifyContent: 'space-between',
  padding: 8,
  alignItems: 'flex-start',
  backgroundColor: cssVar('backgroundDefault'),
  borderRadius: 8,
  button: {
    height: 18,
    width: 34,
  },
  'button span': {
    height: 14,
    width: 14,
  },
});

/**
 * The styles for the parent div that wraps the copy button and the text box.
 */
const clipboardWrapperStyles = css({
  height: '32px',
  border: '1px solid',
  borderColor: cssVar('backgroundDefault'),
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  whiteSpace: 'nowrap',
});

const copyButtonStyles = css(p13Regular, {
  height: '100%',
  backgroundColor: cssVar('backgroundDefault'),
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  padding: '0px 8px',
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    svg: {
      width: '16px',
      height: '16px',
    },
  },
});

/**
 * The link text box on the right side of the copy button styles.
 */
const padLinkTextStyles = css(p13Regular, {
  userSelect: 'all',

  width: '100%',
  overflow: 'hidden',
  padding: '0px 2px',
});

const copyMenuTriggerStyles = css({
  display: 'flex',
  alignItems: 'center',
  svg: { width: 16, height: 16 },
});

const copyMenuItemStyles = css({
  display: 'flex',
  gap: 4,

  svg: { width: 16, height: 16 },
});

interface NotebookSharingPopUpProps {
  readonly hasPaywall?: boolean;
  readonly invitedUsers?: NotebookAvatar[] | null;
  readonly teamUsers?: NotebookAvatar[] | null;
  readonly manageTeamURL?: string;
  readonly teamName?: string;
  readonly isAdmin?: boolean;
  readonly notebook: {
    id: string;
    name: string;
    snapshots?: {
      createdAt?: string;
      updatedAt?: string;
      snapshotName?: string;
    }[];
  };
  readonly hasUnpublishedChanges?: boolean;
  readonly isPublished?: boolean;
  readonly isPublishing?: boolean;
  readonly onPublish?: () => void;
  readonly onRestore?: () => void;
  readonly onUnpublish?: () => void;
}

type TabStates = 'Collaborate' | 'Publish' | 'Embed';

const SNAPSHOT_NAME = 'Published 1';

/**
 * A component that handles the rendering of the notebook sharing pop up and the toggle logic.
 * @param link The notebook link to be rendered in the text box and copied to the clipboard on button click.
 * @returns The notebook sharing pop up.
 */
export const NotebookPublishingPopUp = ({
  notebook,
  hasUnpublishedChanges = false,
  isPublished = false,
  isPublishing = false,
  onPublish = noop,
  hasPaywall,
  invitedUsers,
  teamName,
  teamUsers,
  manageTeamURL,
  isAdmin = false,
  onUnpublish = noop,
  ...sharingProps
}: NotebookSharingPopUpProps): ReturnType<FC> => {
  const [selectedTab, setSelectedTab] = useState<TabStates>('Collaborate');

  const selectTab = (tab: TabStates) => {
    setSelectedTab(tab);
  };

  const [copyDropdown, setCopyDropdown] = useState(false);

  const [shareMenuOpen, setShareMenuOpen] = useState(false);

  const [toggleState, setToggleState] = useState(isPublished);

  const link = isServerSideRendering()
    ? ''
    : new URL(
        notebooks({}).notebook({ notebook }).$,
        window.location.origin
      ).toString();

  const embedLink = `${link}?embed=true`;

  const onPublishToggle = useCallback(
    (newIsPublished: boolean) => {
      setToggleState(newIsPublished);
      newIsPublished ? onPublish() : onUnpublish();
    },
    [onPublish, onUnpublish]
  );

  const toggleMenuOpen = useCallback(() => {
    setShareMenuOpen(!shareMenuOpen);
  }, [shareMenuOpen]);

  const currentSnapshot = notebook.snapshots?.find(
    (ss) => ss.snapshotName === SNAPSHOT_NAME
  );

  const popoverDiv = (
    <div css={popUpStyles}>
      <div css={innerPopUpStyles}>
        <Tabs variant fullWidth useGrid>
          <TabButton
            text="Collaborate"
            isSelected={selectedTab === 'Collaborate'}
            onClick={() => {
              selectTab('Collaborate');
            }}
          />
          <TabButton
            text="Publish"
            isSelected={selectedTab === 'Publish'}
            onClick={() => {
              selectTab('Publish');
            }}
          />
          <TabButton
            text="Embed"
            isSelected={selectedTab === 'Embed'}
            onClick={() => {
              selectTab('Embed');
            }}
          />
        </Tabs>

        {selectedTab === 'Collaborate' && (
          <div css={groupStyles} className="notebook-invitation-popup">
            <NotebookCollaborateTab
              notebook={notebook}
              hasPaywall={hasPaywall}
              usersWithAccess={invitedUsers}
              teamUsers={teamUsers}
              teamName={teamName}
              manageTeamURL={manageTeamURL}
              isAdmin={isAdmin}
              {...sharingProps}
            />
          </div>
        )}
        {selectedTab === 'Publish' && (
          <div css={groupStyles} className="notebook-invitation-popup">
            <NotebookPublishTab
              isAdmin={isAdmin}
              isPublishing={isPublishing}
              isPublished={isPublished}
              toggleState={toggleState}
              link={link}
              embedLink={embedLink}
              onPublishToggle={onPublishToggle}
              hasUnpublishedChanges={hasUnpublishedChanges}
              currentSnapshot={currentSnapshot}
              copyDropdown={copyDropdown}
              setCopyDropdown={setCopyDropdown}
              onPublish={onPublish}
              setShareMenuOpen={setShareMenuOpen}
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Popover.Root
      defaultOpen
      open={shareMenuOpen}
      onOpenChange={(v) => {
        if (!copyDropdown) {
          setShareMenuOpen(v);
        }
      }}
    >
      <Popover.Trigger asChild>
        {isPublished && hasUnpublishedChanges ? (
          <Button
            type="primaryBrand"
            onClick={toggleMenuOpen}
            testId="publish-button"
          >
            <div css={{ position: 'relative' }}>
              <Dot top={-13} right={-20}>
                Share
              </Dot>
            </div>
          </Button>
        ) : (
          <Button
            type="primaryBrand"
            onClick={toggleMenuOpen}
            testId="publish-button"
          >
            Share
          </Button>
        )}
      </Popover.Trigger>
      <Popover.Content sideOffset={15}>{popoverDiv}</Popover.Content>
    </Popover.Root>
  );
};
