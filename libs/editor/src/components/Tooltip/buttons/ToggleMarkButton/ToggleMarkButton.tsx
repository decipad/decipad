import { css } from '@emotion/react';
import {
  getPreventDefaultHandler,
  isMarkActive,
  toggleMark,
  useEventEditorId,
  useStoreEditorState,
} from '@udecode/plate';
import { FC } from 'react';
import { dividerStyle } from '../../styles/divider';

const buttonStyles = css({
  backgroundColor: 'transparent',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  height: '100%',
  borderRadius: '3px',
  padding: '0 8px',
  cursor: 'pointer',
  transition: 'background-color 0.2s ease-out',
  '&:hover': {
    backgroundColor: '#f0f0f2',
  },
  '> svg > path': {
    stroke: 'rgba(0,0,0,0.7)',
    transition: 'stroke 0.2s ease-out',
  },
});

const activeButtonStyles = css({
  '> svg > path': {
    stroke: '#111',
    strokeWidth: '2',
  },
});

interface ToggleMarkButtonProps {
  type: string;
  icon: ReturnType<FC>;
  divider?: boolean;
}

export const ToggleMarkButton = ({
  type,
  icon,
  divider,
}: ToggleMarkButtonProps): ReturnType<FC> => {
  const editor = useStoreEditorState(useEventEditorId('focus'));

  const isActive = !!editor?.selection && isMarkActive(editor, type);

  return (
    <>
      {divider && <div css={dividerStyle} />}
      <button
        css={[buttonStyles, isActive && activeButtonStyles]}
        onMouseDown={
          editor
            ? getPreventDefaultHandler(toggleMark, editor, type)
            : undefined
        }
      >
        {icon}
      </button>
    </>
  );
};
