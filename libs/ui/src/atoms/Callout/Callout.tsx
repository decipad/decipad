import { noop } from '@decipad/utils';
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
  readonly initialIcon?: AvailableIcon;
  readonly initialColor?: AvailableColor;
  readonly saveIcon?: (newIcon: AvailableIcon) => void;
  readonly saveColor?: (newColor: AvailableColor) => void;
}

export const Callout = ({
  children,
  initialIcon = 'Announcement',
  initialColor = 'Malibu',
  saveIcon = noop,
  saveColor = noop,
}: CalloutProps): ReturnType<FC> => {
  const [icon, setIcon] = useState(initialIcon);
  const [color, setColor] = useState(initialColor);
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
        onChangeColor={(newColor) => {
          saveColor(newColor);
          setColor(newColor);
        }}
        onChangeIcon={(newIcon) => {
          saveIcon(newIcon);
          setIcon(newIcon);
        }}
      />
      {children}
    </div>
  );
};
