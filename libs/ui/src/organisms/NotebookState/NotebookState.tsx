import { FC } from 'react';
import { css } from '@emotion/react';
import { cssVar, mediumShadow } from '../../primitives';
import { CurvedArrow } from '../../icons/CurvedArrow/CurvedArrow';

const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  padding: '4px',
  gap: '4px',
  position: 'absolute',
  left: 0,
  top: 0,
  width: '265px',
  height: '40px',
  backgroundColor: cssVar('backgroundColor'),
  border: `1px solid ${cssVar('highlightColor')}`,
  boxShadow: `0px 2px 24px -4px ${mediumShadow}`,
  borderRadius: '8px',
});

export interface NotebookStateProps {
  isUndoAvailable: boolean;
  onUndo: () => void;
  isRedoAvailable: boolean;
  onRedo: () => void;
}

export const NotebookState: FC<NotebookStateProps> = ({
  isUndoAvailable,
  onUndo,
  isRedoAvailable,
  onRedo,
}) => {
  return (
    <div css={wrapperStyles}>
      <div css={{ width: 24, height: 24 }} onClick={() => onUndo()}>
        <CurvedArrow direction="left" active={isUndoAvailable} />
      </div>
      <div css={{ width: 24, height: 24 }} onClick={() => onRedo()}>
        <CurvedArrow direction="right" active={isRedoAvailable} />
      </div>
      Revert changes thing
    </div>
  );
};
