import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import {
  baseSwatches,
  black,
  grey200,
  normalOpacity,
  OpaqueColor,
  setCssVar,
  transparency,
} from '../../primitives';

const buttonStyles = css({
  ...setCssVar('currentTextColor', black.rgb),
  width: '24px',
  height: '24px',
  borderRadius: '4px',
  backgroundColor: grey200.rgb,
  display: 'grid',
  placeItems: 'center',
});

const iconSize = css({
  display: 'inline-block',
  width: '22px',
  height: '22px',
});

type IconButtonProps = {
  readonly onClick?: () => void;
  readonly children: ReactNode;
  readonly color?: OpaqueColor;
  readonly ariaLabel?: string;
};

export const NotebookIconButton: FC<IconButtonProps> = ({
  children,
  onClick,
  color = baseSwatches.Catskill,
  ariaLabel,
}) => {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      css={[
        buttonStyles,
        css({
          backgroundColor: transparency(color, normalOpacity).rgba,
          ':hover, :focus': {
            backgroundColor: color.rgb,
          },
        }),
      ]}
      onClick={onClick}
    >
      <span css={iconSize}>{children}</span>
    </button>
  );
};
