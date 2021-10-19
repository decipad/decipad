import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar } from '../../primitives';
import { noop } from '../../utils';

const styles = css({
  borderRadius: '6px',
  backgroundColor: cssVar('highlightColor'),
});

const iconStyles = css({
  display: 'flex',
  flexDirection: 'column',

  minWidth: '16px',
  minHeight: '16px',
  maxWidth: '32px',
  maxHeight: '32px',

  padding: `20%`,
});

const roundedStyles = css({
  borderRadius: '9999px',
});

interface IconButtonProps {
  readonly children: ReactNode;
  readonly rounded?: boolean;
  readonly onClick?: () => void;
}

export const IconButton = ({
  children,
  rounded = false,
  onClick = noop,
}: IconButtonProps): ReturnType<FC> => {
  return (
    <button
      css={[styles, rounded && roundedStyles]}
      onClick={(event) => {
        event.preventDefault();
        onClick();
      }}
    >
      <span css={iconStyles}>{children}</span>
    </button>
  );
};
