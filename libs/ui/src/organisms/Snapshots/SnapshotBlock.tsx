/* eslint decipad/css-prop-named-variable: 0 */
import { NotebookSnapshotFragment } from '@decipad/graphql-client';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { FC, useState } from 'react';
import copyToClipboard from 'copy-to-clipboard';
import { InputField } from '../../atoms';
import { Toggle } from '../../atoms/Toggle/Toggle';
import { Delete, Link } from '../../icons';
import { cssVar, p13Medium, p14Medium } from '../../primitives';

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

  return (
    <li css={snapshotBlockStyles}>
      <div css={snapshotBlock}>
        <span css={snapshotBlockTitle(snapshotTitleColour)}>
          {snapshot.snapshotName}
        </span>
        <div>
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
          size="full"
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
        <TextWithIcon onClick={() => copyLinktoClipboard(snapshot.id)}>
          <Link />
          <span css={snapshotBlockCopyLinkStyles}>Copy link</span>
        </TextWithIcon>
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
    padding: '8px 6px',
    borderRadius: '6px',
    color: colour || cssVar('textHeavy'),
  });

const snapshotBlockButtons = css({
  borderRadius: '0 0 12px 12px',
  margin: '16px -16px -16px -16px',
  backgroundColor: cssVar('borderSubdued'),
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
