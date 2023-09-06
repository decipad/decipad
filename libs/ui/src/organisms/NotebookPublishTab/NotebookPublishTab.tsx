import { css } from '@emotion/react';
import {
  cssVar,
  p13Medium,
  p13Regular,
  p14Medium,
  p14Regular,
} from '../../primitives';
import { Link } from '../../icons';
import { Button, Toggle, Tooltip } from '../../atoms';
import CopyToClipboard from 'react-copy-to-clipboard';
import { useContext, useState } from 'react';
import { ClientEventsContext } from '@decipad/client-events';
import { format } from 'date-fns';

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

  alignItems: 'center',

  button: {
    height: 18,
    width: 34,
  },
  'button span': {
    height: 14,
    width: 14,
  },
});

const titleStyles = css({
  display: 'flex',
  flexDirection: 'column',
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
  padding: '0px 8px 0px 4px',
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
  padding: '0px 6px',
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

/* eslint decipad/css-prop-named-variable: 0 */
interface NotebookPublishTabProps {
  readonly isAdmin: boolean;
  readonly isPublishing: boolean;
  readonly isPublished: boolean;
  readonly toggleState: boolean;
  readonly hasUnpublishedChanges: boolean;
  readonly link: string;
  readonly embedLink: string;
  readonly currentSnapshot:
    | {
        createdAt?: string;
        updatedAt?: string;
        snapshotName?: string;
      }
    | undefined;
  readonly onPublishToggle: (newIsPublished: boolean) => void;
  readonly copyDropdown: boolean;
  readonly setCopyDropdown: (open: boolean) => void;
  readonly setShareMenuOpen: (open: boolean) => void;
  readonly onPublish: () => void;
}

export const NotebookPublishTab = ({
  isAdmin,
  isPublishing,
  isPublished,
  toggleState,
  hasUnpublishedChanges,
  onPublishToggle,
  currentSnapshot,
  link,
  embedLink,
  copyDropdown,
  setCopyDropdown,
  setShareMenuOpen,
  onPublish,
}: NotebookPublishTabProps) => {
  const clientEvent = useContext(ClientEventsContext);
  const [copiedPublicStatusVisible, setCopiedPublicStatusVisible] =
    useState(false);
  return (
    <div css={innerPopUpStyles}>
      {isAdmin && (
        <>
          <div css={groupStyles}>
            <div
              css={[
                titleAndToggleStyles,
                toggleState && {
                  'button span': { left: `calc(100% - 15px) !important` },
                },
              ]}
            >
              <div css={titleStyles}>
                <p css={css(p14Medium, { color: cssVar('textHeavy') })}>
                  Publish Online
                </p>
                <p css={css(p14Regular, { color: cssVar('textSubdued') })}>
                  {isPublishing
                    ? 'Creating link...'
                    : isPublished
                    ? 'Anyone with link can view'
                    : 'Anyone with link can view'}
                </p>
              </div>

              <Toggle
                ariaRoleDescription="enable publishing"
                active={toggleState}
                onChange={onPublishToggle}
                disabled={isPublishing}
              />
            </div>
          </div>
        </>
      )}
      {isAdmin && hasUnpublishedChanges && (
        <div css={groupStyles}>
          {(currentSnapshot?.createdAt || currentSnapshot?.updatedAt) && (
            <p css={p13Regular} data-testid="version-date">
              Current published version from{' '}
              {format(
                new Date(
                  currentSnapshot.updatedAt ?? currentSnapshot.createdAt ?? ''
                ),
                'LLL do, HH:mm'
              )}
            </p>
          )}
          <div css={horizontalGroupStyles}>
            <Button
              type="secondary"
              onClick={onPublish}
              disabled={isPublishing}
              testId="publish-changes"
            >
              {isPublishing ? 'Sharing...' : 'Share with new changes'}
            </Button>
          </div>
        </div>
      )}
      {isPublished && (
        <div css={groupStyles}>
          <div css={clipboardWrapperStyles}>
            <div css={copyButtonStyles}>
              <Tooltip
                variant="small"
                open={copiedPublicStatusVisible}
                usePortal={false}
                trigger={
                  <div>
                    <CopyToClipboard
                      text={link}
                      onCopy={() => {
                        setCopiedPublicStatusVisible(true);
                        setTimeout(() => {
                          setCopiedPublicStatusVisible(false);
                          setShareMenuOpen(false);
                        }, 1000);
                        // Analytics
                        clientEvent({
                          type: 'action',
                          action: 'notebook share link copied',
                        });
                      }}
                    >
                      <button
                        aria-roledescription="copy url to clipboard"
                        data-testid="copy-published-link"
                        css={{ paddingLeft: '2px', paddingRight: '2px' }}
                      >
                        <Link />
                        <span css={css(p13Medium, { paddingTop: '1px' })}>
                          Copy
                        </span>
                      </button>
                    </CopyToClipboard>
                  </div>
                }
              >
                <p>Copied!</p>
              </Tooltip>
              {/* {isFlagEnabled('EMBED') && (
                <MenuList
                  root
                  dropdown
                  portal={false}
                  open={copyDropdown}
                  onChangeOpen={setCopyDropdown}
                  trigger={
                    <div css={copyMenuTriggerStyles}>
                      <Caret variant="down" />
                    </div>
                  }
                >
                  <MenuItem>
                    <CopyToClipboard text={link}>
                      <div css={copyMenuItemStyles}>
                        <Copy />
                        Copy invitation link
                      </div>
                    </CopyToClipboard>
                  </MenuItem>
                  <MenuItem>
                    <CopyToClipboard text={embedLink}>
                      <div css={copyMenuItemStyles}>
                        <Code />
                        Copy embed link
                      </div>
                    </CopyToClipboard>
                  </MenuItem>
                </MenuList>
              )} */}
            </div>

            <p css={padLinkTextStyles}>{link.replace(/https?:\/\//, '')}</p>
          </div>
        </div>
      )}
    </div>
  );
};
