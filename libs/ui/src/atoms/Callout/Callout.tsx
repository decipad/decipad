import { css } from '@emotion/react';
import { FC, ReactNode, useState } from 'react';
import { iconChoices } from '../../molecules/IconPopover/iconChoices';
import { IconPopover } from '../../molecules/IconPopover/IconPopover';
import {
  baseSwatches,
  cssVar,
  setCssVar,
  transparency,
} from '../../primitives';
import { blockAlignment } from '../../styles';

const { callout } = blockAlignment;

const verticalPadding = '12px';
const verticalMargin = `calc(${callout.paddingTop} - ${verticalPadding})`;

const styles = css(
  callout.typography,
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  {
    backgroundColor: cssVar('highlightColor'),
    borderRadius: '8px',

    display: 'grid',
    gridTemplateColumns: '16px 1fr',
    gridGap: '16px',

    margin: `${verticalMargin} auto 0 auto`,
    padding: `${verticalPadding} 16px`,
  }
);

const iconWrapperStyles = css({
  alignItems: 'center',
  display: 'grid',
  height: `calc(${callout.typography?.fontSize} * ${callout.typography?.lineHeight})`,
  width: '16px',
});

interface CalloutProps {
  readonly children: ReactNode;
}

export const Callout = ({ children }: CalloutProps): ReturnType<FC> => {
  const [icon, setIcon] = useState('Announcement');
  const [iconColor, setIconColor] = useState(baseSwatches.Catskill);

  return (
    <div css={[styles, { backgroundColor: transparency(iconColor, 0.4).rgba }]}>
      <IconPopover
        iconColor={iconColor}
        setIcon={setIcon}
        setIconColor={setIconColor}
        icon={icon}
        trigger={
          <button>
            <span css={iconWrapperStyles}>
              {iconChoices.find(({ name }) => name === icon)?.icon}
            </span>
          </button>
        }
      />
      {children}
    </div>
  );
};
