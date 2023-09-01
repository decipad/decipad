import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { FC } from 'react';
import { Toggle } from '../../atoms/Toggle/Toggle';
import { Delete, Link } from '../../icons';
import { cssVar, p13Medium, p14Regular } from '../../primitives';

interface SnapshotBlockProps {
  readonly snapshotName: string;
  readonly snapshotId: string;
  readonly onClickSnapshotButton: (isSelected: boolean) => void;
  readonly isSelected?: boolean;
}

export const SnapshotBlock: FC<SnapshotBlockProps> = ({
  snapshotName,
  snapshotId,
  onClickSnapshotButton,
  isSelected = false,
}) => {
  return (
    <li key={snapshotId} css={snapshotBlockStyles}>
      <div css={snapshotBlock}>
        <span css={snapshotBlockTitle}>{snapshotName}</span>
        <div>
          <Toggle
            active={isSelected}
            onChange={onClickSnapshotButton}
            ariaRoleDescription="select snapshot"
          />
        </div>
      </div>
      <div css={snapshotBlockButtons}>
        <TextWithIcon>
          <Link />
          <span css={snapshotBlockCopyLinkStyles}>Copy link</span>
        </TextWithIcon>
        <button css={snapshotBlockDeleteStyles}>
          <Delete />
        </button>
      </div>
    </li>
  );
};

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

const snapshotBlockTitle = css(p14Regular, {
  backgroundColor: cssVar('backgroundHeavy'),
  padding: '8px 6px',
  borderRadius: '6px',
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
});
