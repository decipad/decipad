import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { black, grey200, OpaqueColor, setCssVar } from '../../primitives';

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
  readonly selected: boolean;
  readonly color: OpaqueColor;
};

export const NotebookIconButton: FC<IconButtonProps> = ({
  children,
  onClick,
  selected,
  color,
}) => {
  return (
    <button
      type="button"
      css={[buttonStyles, selected && css({ backgroundColor: color.rgb })]}
      onClick={onClick}
    >
      <span css={iconSize}>{children}</span>
    </button>
  );
};
