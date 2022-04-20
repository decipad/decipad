import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { iconChoices } from '../../molecules/IconPopover/iconChoices';
import { IconPopover } from '../../molecules/IconPopover/IconPopover';
import {
  baseSwatches,
  black,
  setCssVar,
  shortAnimationDuration,
} from '../../primitives';

const wrapperStyles = css({
  maxWidth: '580px',
  margin: '0 auto',
});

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

export const EditorIconPopover = (): ReturnType<FC> => {
  const [icon, setIcon] = useState('Rocket');
  const [iconColor, setIconColor] = useState(baseSwatches.Catskill);

  return (
    <div css={wrapperStyles}>
      <IconPopover
        iconColor={iconColor}
        setIcon={setIcon}
        icon={icon}
        setIconColor={setIconColor}
        trigger={
          <button css={[iconWrapper, { backgroundColor: iconColor.rgb }]}>
            <div css={iconSize}>
              {iconChoices.find(({ name }) => name === icon)?.icon}
            </div>
          </button>
        }
      />
    </div>
  );
};
