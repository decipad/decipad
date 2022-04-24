import { css } from '@emotion/react';
import { FC, ReactNode, useState } from 'react';
import { AvailableIcon, getIcon } from '../../icons/icons';
import { IconPopover } from '../../molecules/IconPopover/IconPopover';
import {
  AvailableColor,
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
  cursor: 'pointer',
  'svg > path': {
    stroke: cssVar('currentTextColor'),
  },
});

interface CalloutProps {
  readonly children: ReactNode;
}

export const Callout = ({ children }: CalloutProps): ReturnType<FC> => {
  const initialIcon = 'Announcement';
  const initialColor = 'Malibu';
  const [icon, setIcon] = useState(initialIcon as AvailableIcon);
  const [color, setColor] = useState(initialColor as AvailableColor);
  return (
    <div
      css={[
        styles,
        { backgroundColor: transparency(baseSwatches[color], 0.4).rgba },
      ]}
    >
      <IconPopover
        initialIcon={initialIcon}
        initialColor={initialColor}
        trigger={<span css={iconWrapperStyles}>{getIcon(icon)}</span>}
        onChangeColor={(newColor) => setColor(newColor)}
        onChangeIcon={(newIcon) => setIcon(newIcon)}
      />
      {children}
    </div>
  );
};
