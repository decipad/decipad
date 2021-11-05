import { css } from '@emotion/react';
import { FC } from 'react';
import { LeftArrow } from '../../icons';
import { grey100 } from '../../primitives';
import { noop } from '../../utils';

interface BackButtonProps {
  onClick?: () => void;
  disable?: boolean;
}

const buttonStyles = css({
  width: '32px',
  height: '32px',
  backgroundColor: grey100.rgb,
  borderRadius: '9999px',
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
  disable = false,
}: BackButtonProps): ReturnType<FC> => {
  if (disable) return null;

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
