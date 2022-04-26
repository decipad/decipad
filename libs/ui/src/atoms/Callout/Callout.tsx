import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, ReactNode, useState } from 'react';
import * as icons from '../../icons';
import { IconPopover } from '../../molecules/IconPopover/IconPopover';
import { cssVar, setCssVar, transparency } from '../../primitives';
import { blockAlignment } from '../../styles';
import { AvailableSwatchColor, baseSwatches, UserIconKey } from '../../utils';

const { callout } = blockAlignment;

const verticalPadding = '12px';
const verticalMargin = `calc(${callout.paddingTop} - ${verticalPadding})`;

const styles = css(
  callout.typography,
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  {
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
  readonly initialIcon?: UserIconKey;
  readonly initialColor?: AvailableSwatchColor;
  readonly saveIcon?: (newIcon: UserIconKey) => void;
  readonly saveColor?: (newColor: AvailableSwatchColor) => void;
}

export const Callout = ({
  children,
  initialIcon = 'Announcement',
  initialColor = 'Malibu',
  saveIcon = noop,
  saveColor = noop,
}: CalloutProps): ReturnType<FC> => {
  const [icon, setIcon] = useState<UserIconKey>(initialIcon);
  const [color, setColor] = useState<AvailableSwatchColor>(initialColor);
  const Icon = icons[icon];
  return (
    <div
      css={[
        styles,
        { backgroundColor: transparency(baseSwatches[color], 0.4).rgba },
      ]}
    >
      <IconPopover
        color={initialColor}
        trigger={
          <span css={iconWrapperStyles}>
            <Icon />
          </span>
        }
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
