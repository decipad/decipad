import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { IconPopover } from '../../molecules/IconPopover/IconPopover';
import * as icons from '../../icons';
import { black, setCssVar, shortAnimationDuration } from '../../primitives';
import { AvailableSwatchColor, baseSwatches, UserIconKey } from '../../utils';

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
  readonly initialIcon?: UserIconKey;
  readonly initialColor?: AvailableSwatchColor;
  readonly saveIcon?: (newIcon: UserIconKey) => void;
  readonly saveColor?: (newColor: AvailableSwatchColor) => void;
};

export const EditorIcon = ({
  initialIcon = 'Rocket',
  initialColor = 'Catskill',
  saveIcon = noop,
  saveColor = noop,
}: EditorIconProps): ReturnType<FC> => {
  const [icon, setIcon] = useState(initialIcon as UserIconKey);
  const [color, setColor] = useState(initialColor as AvailableSwatchColor);
  const Icon = icons[icon];
  return (
    <IconPopover
      color={initialColor}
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
          <div css={iconSize}>
            <Icon />
          </div>
        </button>
      }
    />
  );
};
