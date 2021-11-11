import { css } from '@emotion/react';
import { FC } from 'react';
import { LeftArrow } from '../../icons';
import { cssVar } from '../../primitives';
import { noop } from '../../utils';

interface BackButtonProps {
  onClick?: () => void;
}

const buttonStyles = css({
  width: '32px',
  height: '32px',
  backgroundColor: cssVar('highlightColor'),
  borderRadius: '100vmax',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

const iconStyles = css({
  width: '20px',
  height: '20px',
  display: 'inline-block',
});

export const BackButton = ({
  onClick = noop,
}: BackButtonProps): ReturnType<FC> => {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      css={buttonStyles}
    >
      <span css={iconStyles}>
        <LeftArrow />
      </span>
    </button>
  );
};
