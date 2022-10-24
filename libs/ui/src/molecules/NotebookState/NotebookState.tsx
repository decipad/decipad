import { FC } from 'react';
import { css } from '@emotion/react';
import { cssVar, grey100, grey50, mediumShadow } from '../../primitives';
import { CurvedArrow } from '../../icons/CurvedArrow/CurvedArrow';

const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  padding: '4px',
  gap: '4px',
  position: 'fixed',
  height: '42px',
  backgroundColor: cssVar('backgroundColor'),
  border: `1px solid ${cssVar('highlightColor')}`,
  boxShadow: `0px 2px 24px -4px ${mediumShadow}`,
  borderRadius: '8px',
  bottom: '16px',
});

const buttonStyles = css({
  width: 32,
  height: 32,
  backgroundColor: grey100.rgb,
  borderRadius: 6,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  transition: 'all 0.5s ease-in-out',
  ':hover': {
    backgroundColor: grey50.rgb,
  },
});

export interface NotebookStateProps {
  undo: () => void;
  redo: () => void;
  revertChanges: () => void;
  canUndo: boolean;
  canRedo: boolean;
  readOnly: boolean;
}

export const NotebookState: FC<NotebookStateProps> = ({
  undo,
  redo,
  revertChanges,
  canUndo,
  canRedo,
  readOnly,
}) => {
  return (
    <div
      css={[
        wrapperStyles,
        {
          right: readOnly ? '32px' : '64px',
        },
      ]}
    >
      <div css={buttonStyles}>
        <div css={{ width: 24, height: 24 }} onClick={undo}>
          <CurvedArrow direction="left" active={canUndo} />
        </div>
      </div>
      <div css={buttonStyles}>
        <div css={{ width: 24, height: 24 }} onClick={redo}>
          <CurvedArrow direction="right" active={canRedo} />
        </div>
      </div>
      <button onClick={revertChanges}>Revert Changes</button>
    </div>
  );
};
