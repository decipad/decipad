/* eslint decipad/css-prop-named-variable: 0 */
import { NotebookSnapshotFragment } from '@decipad/graphql-client';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { ClientEventsContext } from '@decipad/client-events';
import { FC, useContext, useState } from 'react';
import CopyToClipboard from 'react-copy-to-clipboard';
import copyToClipboard from 'copy-to-clipboard';
import { InputField, Tooltip } from '../../atoms';
import { Toggle } from '../../atoms/Toggle/Toggle';
import { Delete, Link } from '../../icons';
import { cssVar, p14Medium, p13Medium } from '../../primitives';

interface SnapshotBlockProps {
  readonly snapshot: NotebookSnapshotFragment;
  readonly onClickSnapshotButton: (isSelected: boolean) => void;
  readonly isSelected?: boolean;
  readonly updateSnapshotDescription?: (
    name: string,
    description?: string
  ) => void;
  readonly deleteSnapshot: (snapshotId: string) => void;
}

export const SnapshotBlock: FC<SnapshotBlockProps> = ({
  snapshot,
  onClickSnapshotButton,
  isSelected = false,
  updateSnapshotDescription = noop,
  deleteSnapshot = noop,
}) => {
  const [snapshotDescription, setSnapshotDescription] = useState(
    snapshot.description || ''
  );
  const snapshotTitleColour = snapshot.colour || '';

  const copyLinktoClipboard = (snapshotId: string) => {
    const url = `${window.origin}${window.location.pathname}?snapshot=${snapshotId}`;
    copyToClipboard(url);
  };
  const clientEvent = useContext(ClientEventsContext);
  const [copiedSnapshotLinkVisible, setCopiedSnapshotLinkVisible] =
    useState(false);

  return (
    <li css={snapshotBlockStyles}>
      <div css={snapshotBlock}>
        <span css={snapshotBlockTitle(snapshotTitleColour)}>
          {snapshot.snapshotName}
        </span>
        <div css={toggleWrapper}>
          <Toggle
            active={isSelected}
            onChange={onClickSnapshotButton}
            ariaRoleDescription="select snapshot"
          />
        </div>
      </div>
      <div css={snapshotBlockDescriptionStyles}>
        <InputField
          value={snapshotDescription}
          onChange={setSnapshotDescription}
          size="smallfull"
          noBorder={true}
          placeholder="Description (optional)"
          onBlur={() =>
            updateSnapshotDescription(
              snapshot.snapshotName,
              snapshotDescription
            )
          }
        />
      </div>
      <div css={snapshotBlockButtons}>
        <Tooltip
          variant="small"
          open={copiedSnapshotLinkVisible}
          usePortal={false}
          trigger={
            <div>
              <CopyToClipboard
                text="Copy link"
                onCopy={() => {
                  setCopiedSnapshotLinkVisible(true);
                  setTimeout(() => {
                    setCopiedSnapshotLinkVisible(false);
                    copyLinktoClipboard(snapshot.id);
                  }, 1000);
                  clientEvent({
                    type: 'action',
                    action: 'notebook snapshot link copied',
                  });
                }}
              >
                <TextWithIcon
                  aria-roledescription="copy url to clipboard"
                  data-testid="copy-snapshot-link"
                >
                  <Link />
                  <span css={snapshotBlockCopyLinkStyles}>Copy link</span>
                </TextWithIcon>
              </CopyToClipboard>
            </div>
          }
        >
          <p>Copied!</p>
        </Tooltip>
        <button
          css={snapshotBlockDeleteStyles}
          onClick={() => deleteSnapshot(snapshot.id)}
        >
          <Delete />
        </button>
      </div>
    </li>
  );
};

const toggleWrapper = css({
  button: {
    height: '18px',
    width: '34px',
    span: {
      height: '14px',
      width: '14px',
    },
    '[aria-checked=true]': {
      left: 'calc(100% - 15px)',
    },
  },
});

const snapshotBlockDescriptionStyles = css({
  marginTop: '16px',
  marginBottom: '16px',
});

const snapshotBlockDeleteStyles = css({
  svg: {
    width: '16px',
    height: '16px',
  },
});

const snapshotBlockCopyLinkStyles = css(p13Medium, {
  color: cssVar('textDefault'),
});

const snapshotBlock = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

const snapshotBlockStyles = css({
  border: `1px solid ${cssVar('borderSubdued')}`,
  borderRadius: '12px',
  padding: '16px',
});

const snapshotBlockTitle = (colour: string) =>
  css(p14Medium, {
    backgroundColor: cssVar('backgroundHeavy'),
    // trying to match designs in px while trying to match our mixins for font-sizes
    padding: '0.14rem 0.375rem',
    borderRadius: '6px',
    color: colour || cssVar('textHeavy'),
  });

const snapshotBlockButtons = css({
  borderRadius: '0 0 10px 10px',
  margin: '16px -16px -16px -16px',
  backgroundColor: cssVar('backgroundDefault'),
  padding: '8px 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

const TextWithIcon = styled.div({
  whiteSpace: 'nowrap',
  display: 'flex',
  justifyContent: 'center',
  gap: '4px',

  svg: {
    height: '16px',
    width: '16px',
  },
  cursor: 'pointer',
});
