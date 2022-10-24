import { FC } from 'react';
import { css } from '@emotion/react';
import { useTEditorState } from '@decipad/editor-types';
import { cssVar, grey100, mediumShadow } from '../../primitives';
import { CurvedArrow } from '../../icons/CurvedArrow/CurvedArrow';

const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  padding: '4px',
  gap: '4px',
  position: 'fixed',
  height: '40px',
  backgroundColor: cssVar('backgroundColor'),
  border: `1px solid ${cssVar('highlightColor')}`,
  boxShadow: `0px 2px 24px -4px ${mediumShadow}`,
  borderRadius: '8px',
  bottom: '16px',
  right: '64px',
});

export interface NotebookStateProps {}

export const NotebookState: FC<NotebookStateProps> = () => {
  const editor = useTEditorState();
  return (
    <div css={wrapperStyles}>
      <div
        css={{
          width: 32,
          height: 32,
          backgroundColor: grey100.rgb,
          borderRadius: 6,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div css={{ width: 24, height: 24 }} onClick={() => editor.undo()}>
          <CurvedArrow
            direction="left"
            active={!!editor.undoManager?.canUndo?.()}
          />
        </div>
      </div>
      <div
        css={{
          width: 32,
          height: 32,
          backgroundColor: grey100.rgb,
          borderRadius: 6,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          css={{ width: 24, height: 24, backgroundColor: grey100.rgb }}
          onClick={() => editor.redo()}
        >
          <CurvedArrow
            direction="right"
            active={!!editor.undoManager?.canRedo?.()}
          />
        </div>
      </div>
    </div>
  );
};
