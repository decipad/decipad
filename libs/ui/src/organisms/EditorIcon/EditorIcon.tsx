import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { AvailableIcon, getIcon } from '../../icons/icons';
import { IconPopover } from '../../molecules/IconPopover/IconPopover';
import {
  AvailableColor,
  baseSwatches,
  black,
  setCssVar,
  shortAnimationDuration,
} from '../../primitives';

const iconWrapper = css({
  width: '32px',
  height: '32px',
  display: 'grid',
  placeItems: 'center',
  borderRadius: '6px',
  transition: `background-color ${shortAnimationDuration} ease-out`,
});

const iconSize = css({
  ...setCssVar('currentTextColor', black.rgb),
  height: '24px',
  width: '24px',
});

type EditorIconProps = {
  readonly initialIcon?: AvailableIcon;
  readonly initialColor?: AvailableColor;
  readonly saveIcon?: (newIcon: AvailableIcon) => void;
  readonly saveColor?: (newColor: AvailableColor) => void;
};

export const EditorIcon = ({
  initialIcon = 'Rocket',
  initialColor = 'Catskill',
  saveIcon = noop,
  saveColor = noop,
}: EditorIconProps): ReturnType<FC> => {
  const [icon, setIcon] = useState(initialIcon as AvailableIcon);
  const [color, setColor] = useState(initialColor as AvailableColor);
  return (
    <IconPopover
      initialIcon={initialIcon}
      initialColor={initialColor}
      onChangeColor={(newColor) => {
        saveColor(newColor);
        setColor(newColor);
      }}
      onChangeIcon={(newIcon) => {
        saveIcon(newIcon);
        setIcon(newIcon);
      }}
      trigger={
        <button
          css={[iconWrapper, { backgroundColor: baseSwatches[color].rgb }]}
        >
          <div css={iconSize}>{getIcon(icon)}</div>
        </button>
      }
    />
  );
};
